import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getUserBySession, getSubscription, getUsage, incrementUsage, getCredits, consumeCredit, isAdminEmail } from "../../user-store";
import { PLANS } from "../../plans";

type AdaptRequest = { text?: string; images?: string[]; profiles?: string[]; stage?: string; intensity?: string; language?: string; maintainStructure?: boolean };
type Pictogram = { word: string; arasaacTerm: string };
type Adaptation = { title: string; adaptedHtml: string; pictograms: Pictogram[]; teacherNote: string; keyPoints: string[]; questions: string[] };
type Tier = "admin" | "subscription" | "user_credit";

const MAX_TEXT_LENGTH = 24_000;
const OPUS_MODEL = "claude-opus-5";
const SONNET_MODEL = "claude-sonnet-5";
const EXTRA_PRICE_LABEL = `${((Number(process.env.ADAPTA_EXTRA_PRICE_CENTS ?? 199)) / 100).toFixed(2).replace(".", ",")}€`;
const SYSTEM_PROMPT = `Eres un asistente pedagógico para adaptar materiales escolares de forma inclusiva. No diagnosticas, no sustituyes al docente y no inventas hechos. Aplica Diseño Universal para el Aprendizaje y máxima accesibilidad si coinciden perfiles.

Perfiles: TEA (lenguaje literal, pasos numerados); TDL (sujeto-verbo-objeto, léxico frecuente); discapacidad intelectual (lectura fácil, una idea por párrafo); AACC (enriquece sin infantilizar); dislexia (bloques breves y palabras visualmente complejas destacadas); discalculia (números claros y pasos explícitos); TDA/TDAH (casillas [ ] y verbos de acción destacados).
Calibra la carga sintáctica a Infantil, Primaria o ESO y a intensidad leve, moderada o intensa. Traduce al idioma solicitado con registro escolar correcto.

Responde exclusivamente JSON: {"title":"...","adaptedHtml":"HTML con solo p, ul, ol, li y span class=highlight data-picto=termino; usa [ ] para tareas","pictograms":[{"word":"palabra exacta","arasaacTerm":"término de búsqueda"}],"teacherNote":"2 frases para docente","keyPoints":["..."],"questions":["..."]}. No uses estilos, enlaces, scripts ni datos personales. No incluyas texto fuera del JSON ni bloques de código.`;

const asText = (value: unknown) => typeof value === "string" ? value.slice(0, 10_000).replace(/[<>]/g, "") : "";
function cleanHtml(value: unknown): string {
  let html = (typeof value === "string" ? value.slice(0, 10_000) : "").replace(/<(?!\/?(?:p|ul|ol|li|span)(?:\s[^>]*)?>)[^>]*>/gi, "");
  html = html.replace(/<span\b[^>]*>/gi, tag => {
    const term = /data-picto\s*=\s*["']([^"']{1,80})["']/i.exec(tag)?.[1]?.replace(/[<>"']/g, "") || "";
    return term ? `<span class="highlight" data-picto="${term}">` : "<span class=\"highlight\">";
  });
  return html.replace(/<(p|ul|ol|li)\b[^>]*>/gi, "<$1>").replace(/<\/(p|ul|ol|li|span)\s*>/gi, "</$1>");
}
function list(value: unknown, max = 8): string[] { return Array.isArray(value) ? value.filter(item => typeof item === "string").map(item => item.slice(0, 500)).slice(0, max) : []; }
function normalize(raw: unknown): Adaptation {
  const value = raw as Record<string, unknown>;
  const adaptedHtml = cleanHtml(value.adaptedHtml);
  return { title: asText(value.title) || "Ficha adaptada", adaptedHtml: adaptedHtml || "<p>No se pudo generar el contenido adaptado.</p>", pictograms: Array.isArray(value.pictograms) ? value.pictograms.map(item => item as Record<string, unknown>).map(item => ({ word: asText(item.word), arasaacTerm: asText(item.arasaacTerm) })).filter(item => item.word && item.arasaacTerm).slice(0, 24) : [], teacherNote: asText(value.teacherNote), keyPoints: list(value.keyPoints, 5), questions: list(value.questions, 5) };
}
function userPrompt(input: Required<AdaptRequest>) { return `Adapta este material. Perfiles: ${input.profiles.join(", ") || "apoyo general"}. Etapa: ${input.stage}. Intensidad: ${input.intensity}. Idioma: ${input.language}. Mantener estructura: ${input.maintainStructure ? "sí" : "no"}.\n\nMATERIAL:\n${input.text}`; }

function imageBlock(dataUrl: string): Anthropic.ImageBlockParam | null {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  return { type: "image", source: { type: "base64", media_type: match[1] as "image/jpeg" | "image/png" | "image/webp", data: match[2] } };
}

const client = new Anthropic();

// Subscription-tier conversions run on Sonnet 5 (priced so the plan stays profitable even in
// a heavy month). One-off top-ups (1,99€) run on Opus 5 — top quality, huge per-unit margin.
async function generateWithClaude(data: Required<AdaptRequest>, model: string): Promise<string> {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("missing_key");
  const imageBlocks = data.images.map(imageBlock).filter((block): block is Anthropic.ImageBlockParam => block !== null);
  const content: Anthropic.MessageParam["content"] = imageBlocks.length ? [{ type: "text", text: userPrompt(data) }, ...imageBlocks] : userPrompt(data);
  const message = await client.messages.create({ model, max_tokens: 16000, system: SYSTEM_PROMPT, thinking: { type: "adaptive" }, messages: [{ role: "user", content }] });
  if (message.stop_reason === "refusal") throw new Error("refusal");
  const textBlock = message.content.find((block): block is Anthropic.TextBlock => block.type === "text");
  return textBlock?.text?.replace(/^```json\s*|\s*```$/g, "") || "{}";
}

export async function POST(request: NextRequest) {
  const authedUser = await getUserBySession(request.cookies.get("adapta_session")?.value);
  if (!authedUser) return NextResponse.json({ error: "Inicia sesión para generar fichas.", loginRequired: true }, { status: 401 });

  const input = await request.json() as AdaptRequest;
  const text = input.text?.trim().slice(0, MAX_TEXT_LENGTH) || "";
  const images = Array.isArray(input.images) ? input.images.filter(image => typeof image === "string" && image.startsWith("data:image/")).slice(0, 5) : [];
  if (!text && images.length === 0) return NextResponse.json({ error: "Añade un documento legible." }, { status: 400 });

  let tier: Tier | null = isAdminEmail(authedUser.email) ? "admin" : null;
  if (!tier) {
    const subscription = await getSubscription(authedUser.id);
    if (subscription?.status === "active") {
      const used = await getUsage(authedUser.id);
      if (used < PLANS[subscription.plan].limit) tier = "subscription";
    }
  }
  if (!tier) {
    const credits = await getCredits(authedUser.id);
    if (credits > 0) tier = "user_credit";
  }
  if (!tier) {
    return NextResponse.json({ error: `Has agotado tu plan de este mes. Compra una ficha extra por ${EXTRA_PRICE_LABEL} o mejora tu suscripción.`, paymentRequired: true, loggedIn: true }, { status: 402 });
  }

  const data: Required<AdaptRequest> = { text: text || "Extrae y adapta el contenido escolar de las páginas adjuntas.", images, profiles: Array.isArray(input.profiles) ? input.profiles.slice(0, 3) : [], stage: input.stage || "Segundo ciclo de Primaria", intensity: input.intensity || "Apoyo moderado", language: input.language || "Castellano", maintainStructure: input.maintainStructure !== false };

  let raw: string;
  try {
    raw = await generateWithClaude(data, tier === "subscription" ? SONNET_MODEL : OPUS_MODEL); // admin and user_credit both get top quality
  } catch (error) {
    if (error instanceof Error && error.message === "missing_key") return NextResponse.json({ error: "El servidor no tiene configurada la clave de Claude." }, { status: 503 });
    return NextResponse.json({ error: "Claude no pudo generar la adaptación." }, { status: 502 });
  }

  let adaptation: Adaptation;
  try {
    adaptation = normalize(JSON.parse(raw));
  } catch {
    return NextResponse.json({ error: "La respuesta de adaptación no era válida." }, { status: 502 });
  }

  if (tier === "subscription") await incrementUsage(authedUser.id);
  else if (tier === "user_credit") await consumeCredit(authedUser.id);

  return NextResponse.json({ adaptation });
}
