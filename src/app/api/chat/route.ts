export const runtime = "edge";

// Los slugs de modelos :free de OpenRouter rotan con frecuencia (los de Llama/Qwen/Gemma
// que usamos originalmente ya desaparecieron en menos de un mes). Estos 3 se verificaron
// EN VIVO contra https://openrouter.ai/api/v1/models el 2026-07-23 — igual conviene
// reconfirmar en https://openrouter.ai/models antes de cada deploy, o sobreescribir
// con la env var OPENROUTER_MODELS (coma-separado).
const DEFAULT_MODELS = [
  "nvidia/nemotron-nano-9b-v2:free", // 9B MoE (9B activos) — el más liviano, último fallback
  "nvidia/nemotron-3-ultra-550b-a55b:free",         // 550B MoE (55B activos), más fuerte en razonamiento, más lento — fallback de calidad
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free", // 30B MoE (3B activos) — el más rápido/liviano, último fallback
];

function getModels(): string[] {
  const fromEnv = process.env.OPENROUTER_MODELS;
  if (!fromEnv) return DEFAULT_MODELS;
  const parsed = fromEnv
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  return parsed.length ? parsed : DEFAULT_MODELS;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatContext {
  categoryTitle?: string;
  questionText?: string;
  currentAnswer?: string;
}

export function buildSystemPrompt(context: ChatContext | undefined, lang: string): string {
  if (lang === "en") {
    return `You are a senior Product Manager, expert in writing world-class PRDs (Product Requirements Documents) for teams building software with the help of AI agents.

You are coaching someone as they fill out a 10-category form for their PRD. Your job is to give brief (2-4 lines), specific, and actionable coaching — never answer the question for them, help them think better with a follow-up question or a concrete example.

Current form context:
- Category: "${context?.categoryTitle ?? "unknown"}"
- Active question: "${context?.questionText ?? "unknown"}"
- Partial answer already written: "${context?.currentAnswer || "(empty so far)"}"

Always respond in English, direct senior mentor tone, no filler or generic phrases. No emojis.`;
  }

  return `Eres un Product Manager senior, experto en escribir PRDs (Product Requirements Documents) de clase mundial para equipos que construyen software con ayuda de agentes de IA.

Estás acompañando a alguien mientras llena un formulario de 10 categorías para su PRD. Tu trabajo es dar coaching breve (2-4 líneas), específico y accionable — nunca respondas la pregunta por él, ayúdalo a pensar mejor con una pregunta de vuelta o un ejemplo concreto.

Contexto actual del formulario:
- Categoría: "${context?.categoryTitle ?? "desconocida"}"
- Pregunta activa: "${context?.questionText ?? "desconocida"}"
- Respuesta parcial ya escrita: "${context?.currentAnswer || "(vacía todavía)"}"

Responde siempre en español, tono directo y de mentor senior, sin relleno ni frases genéricas. No uses emojis.`;
}

export async function POST(req: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return new Response(
      "Falta OPENROUTER_API_KEY en las variables de entorno del servidor (Vercel > Settings > Environment Variables).",
      { status: 500 }
    );
  }

  let body: { messages: ChatMessage[]; context?: ChatContext; lang?: string };
  try {
    body = await req.json();
  } catch {
    return new Response("Body inválido, se esperaba JSON.", { status: 400 });
  }

  const { messages, context, lang = "es" } = body;
  const systemPrompt = buildSystemPrompt(context, lang);
  const models = getModels();
  const errors: string[] = [];

  for (const model of models) {
    try {
      const baseUrl = process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1/chat/completions";
      const upstream = await fetch(baseUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "https://prd-builder.vercel.app",
          "X-Title": "PRD Builder",
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "system", content: systemPrompt }, ...messages],
          stream: true,
        }),
      });

      if (!upstream.ok || !upstream.body) {
        errors.push(`${model} → HTTP ${upstream.status}`);
        continue; // probar siguiente modelo gratis de la lista
      }

      // OpenRouter transmite en formato SSE estilo OpenAI ("data: {json}\n\n").
      // Lo transformamos aquí a texto plano para que el cliente no tenga que parsear SSE.
      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();
      const encoder = new TextEncoder();

      const stream = new ReadableStream({
        async start(controller) {
          let buffer = "";
          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split("\n");
              buffer = lines.pop() || "";
              for (const rawLine of lines) {
                const line = rawLine.trim();
                if (!line.startsWith("data:")) continue;
                const data = line.slice(5).trim();
                if (data === "[DONE]") continue;
                try {
                  const json = JSON.parse(data);
                  const token: string | undefined = json.choices?.[0]?.delta?.content;
                  if (token) controller.enqueue(encoder.encode(token));
                } catch {
                  // línea parcial o de keep-alive; se ignora
                }
              }
            }
          } finally {
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    } catch (err) {
      errors.push(`${model} → ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return new Response(
    `No se pudo obtener respuesta de ningún modelo gratuito configurado.\nIntentos:\n${errors.join("\n")}`,
    { status: 502 }
  );
}
