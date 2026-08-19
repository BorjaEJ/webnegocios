import { NextResponse } from "next/server";

type AdaptRequest = {
  text?: string;
  images?: string[];
  profiles?: string[];
  stage?: string;
  intensity?: string;
  language?: string;
};

const MAX_TEXT_LENGTH = 24_000;

function promptFor(input: Required<AdaptRequest>): string {
  return `Eres especialista en diseño universal para el aprendizaje. Crea un BORRADOR de ficha educativa; no diagnostiques ni sustituyas al docente.

Material: ${input.text}
Perfiles de apoyo: ${input.profiles.join(", ") || "apoyo general"}
Etapa: ${input.stage}
Intensidad: ${input.intensity}
Idioma de salida: ${input.language}

Devuelve exclusivamente JSON válido con este esquema:
{"title":"string","adaptedText":"string","keyPoints":["string"],"questions":["string"],"teacherNote":"string"}

Reglas: usa lenguaje claro, frases breves, no inventes hechos del material, conserva el propósito académico, formula entre 2 y 4 puntos clave y 2 preguntas comprensibles. Señala con prudencia que el resultado necesita revisión docente.`;
}

function parseJson(content: string) {
  const cleaned = content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  return JSON.parse(cleaned) as { title: string; adaptedText: string; keyPoints: string[]; questions: string[]; teacherNote: string };
}

export async function POST(request: Request) {
  const input = await request.json() as AdaptRequest;
  const text = input.text?.trim().slice(0, MAX_TEXT_LENGTH) || "";
  const images = Array.isArray(input.images) ? input.images.filter(image => typeof image === "string" && image.startsWith("data:image/")).slice(0, 5) : [];
  if (!text && images.length === 0) return NextResponse.json({ error: "Añade texto extraído del material o un documento legible." }, { status: 400 });
  if (!process.env.GROQ_API_KEY) return NextResponse.json({ error: "El servidor no tiene configurada la clave de Groq." }, { status: 503 });

  const payload: Required<AdaptRequest> = {
    text: text || "Extrae y adapta el contenido pedagógico visible en las páginas adjuntas.",
    images,
    profiles: Array.isArray(input.profiles) ? input.profiles.slice(0, 3) : [],
    stage: input.stage || "Primaria",
    intensity: input.intensity || "Apoyo moderado",
    language: input.language || "Castellano",
  };
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.GROQ_ADAPTA_MODEL || "qwen/qwen3.6-27b",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: images.length ? [{ type: "text", text: promptFor(payload) }, ...images.map(url => ({ type: "image_url", image_url: { url } }))] : promptFor(payload) }],
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) return NextResponse.json({ error: "No se pudo generar la adaptación." }, { status: 502 });
  const body = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  try {
    const adaptation = parseJson(body.choices?.[0]?.message?.content || "");
    return NextResponse.json({ adaptation });
  } catch {
    return NextResponse.json({ error: "La respuesta del modelo no tenía el formato esperado." }, { status: 502 });
  }
}
