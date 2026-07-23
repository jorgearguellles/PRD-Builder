# PRD Builder

Landing page + formulario para construir un PRD de clase mundial, con un coach de IA (modelos open-weight gratis vía OpenRouter) que te acompaña mientras respondes.

## Stack
- Next.js 14 (App Router) + TypeScript + Tailwind
- `/api/chat` — Route Handler (Edge Runtime) que proxya a OpenRouter, nunca expone la key al navegador
- Autosave en `localStorage`, descarga de `PRD.md` client-side

## Setup local

```bash
npm install
cp .env.example .env.local   # agrega tu OPENROUTER_API_KEY
npm run dev
```

## Cómo conseguir la API key gratis

1. Crea cuenta en https://openrouter.ai (sin tarjeta).
2. Genera una key en https://openrouter.ai/keys.
3. Pégala en `.env.local` como `OPENROUTER_API_KEY`.
4. (Opcional pero recomendado) Compra alguna vez ≥$10 de créditos — sube el límite diario de 50 a 1000 requests/día en los modelos `:free`, aunque no gastes ese crédito.

**Los slugs de modelos `:free` rotan seguido.** Antes de deploy, verifica en https://openrouter.ai/models cuáles siguen activos y actualiza `OPENROUTER_MODELS` en tus env vars si hace falta (coma-separado, se usan como fallback en orden).

## Deploy en Vercel (free / Hobby)

```bash
npm i -g vercel   # si no lo tienes
vercel
vercel env add OPENROUTER_API_KEY
vercel env add OPENROUTER_MODELS   # opcional
vercel --prod
```

Hobby alcanza de sobra (300s de ejecución con Fluid Compute, 1M invocaciones/mes). Único límite real: Hobby es para uso no-comercial según el ToS de Vercel — si monetizas esto, sube a Pro.

## Límites a tener en cuenta
- OpenRouter free: 50 req/día (o 1000/día si compraste créditos alguna vez), 20 req/min.
- Si un modelo `:free` está saturado o fue removido, el route handler prueba el siguiente de `OPENROUTER_MODELS` automáticamente.
- Estas cuotas gratis cambian sin aviso en todo el sector — no lo uses para algo con SLA crítico.
