import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PRD Builder — Construye un PRD de clase mundial",
  description:
    "Responde 10 categorías de preguntas, acompañado de un agente experto en PRDs, y descarga un PRD.md listo para empezar a construir.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
