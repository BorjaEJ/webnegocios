import { NextResponse } from "next/server";

type AdaptRequest = { text?: string; images?: string[]; profiles?: string[]; stage?: string; intensity?: string; language?: string; maintainStructure?: boolean };
type Pictogram = { word: string; arasaacTerm: string };
type Adaptation = { title: string; adaptedHtml: string; pictograms: Pictogram[]; teacherNote: string; keyPoints: string[]; questions: string[] };
const MAX_TEXT_LENGTH = 24_000;
const SYSTEM_PROMPT = `Eres un asistente pedagógico para adaptar materiales escolares de forma inclusiva. No diagnosticas, no sustituyes al docente y no inventas hechos. Aplica Diseño Universal para el Aprendizaje y máxima accesibilidad si coinciden perfiles.

Perfiles: TEA (lenguaje literal, pasos numerados); TDL (sujeto-verbo-objeto, léxico frecuente); discapacidad intelectual (lectura fácil, una idea por párrafo); AACC (enriquece sin infantilizar); dislexia (bloques breves y palabras visualmente complejas destacadas); discalculia (números claros y pasos explícitos); TDA/TDAH (casillas [ ] y verbos de acción destacados).
Calibra la carga sintáctica a Infantil, Primaria o ESO y a intensidad leve, moderada o intensa. Traduce al idioma solicitado con registro escolar correcto.

Responde exclusivamente JSON: {"title":"...","adaptedHtml":"HTML con solo p, ul, ol, li y span class=highlight data-picto=termino; usa [ ] para tareas","pictograms":[{"word":"palabra exacta","arasaacTerm":"término de búsqueda"}],"teacherNote":"2 frases para docente","keyPoints":["..."],"questions":["..."]}. No uses estilos, enlaces, scripts ni datos personales.`;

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
export async function POST(request: Request) {
  const input = await request.json() as AdaptRequest;
  const text = input.text?.trim().slice(0, MAX_TEXT_LENGTH) || "";
  const images = Array.isArray(input.images) ? input.images.filter(image => typeof image === "string" && image.startsWith("data:image/")).slice(0, 5) : [];
  if (!text && images.length === 0) return NextResponse.json({ error: "Añade un documento legible." }, { status: 400 });
  if (!process.env.GROQ_API_KEY) return NextResponse.json({ error: "El servidor no tiene configurada la clave de Groq." }, { status: 503 });
  const data: Required<AdaptRequest> = { text: text || "Extrae y adapta el contenido escolar de las páginas adjuntas.", images, profiles: Array.isArray(input.profiles) ? input.profiles.slice(0, 3) : [], stage: input.stage || "Segundo ciclo de Primaria", intensity: input.intensity || "Apoyo moderado", language: input.language || "Castellano", maintainStructure: input.maintainStructure !== false };
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: process.env.GROQ_ADAPTA_MODEL || "openai/gpt-oss-20b", temperature: 0.2, response_format: { type: "json_object" }, messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: images.length ? [{ type: "text", text: userPrompt(data) }, ...images.map(url => ({ type: "image_url", image_url: { url } }))] : userPrompt(data) }] }), signal: AbortSignal.timeout(45_000) });
  if (!response.ok) return NextResponse.json({ error: "Groq no pudo generar la adaptación." }, { status: 502 });
  try { const body = await response.json() as { choices?: Array<{ message?: { content?: string } }> }; const content = body.choices?.[0]?.message?.content?.replace(/^```json\s*|\s*```$/g, "") || "{}"; return NextResponse.json({ adaptation: normalize(JSON.parse(content)) }); }
  catch { return NextResponse.json({ error: "La respuesta de adaptación no era válida." }, { status: 502 }); }
}
