import { Category } from "./types";

// Cada categoría define preguntas con: text (la pregunta), help (explicación) y example.
// El id se genera automáticamente como `${categoryIndex}-${questionIndex}`.
export const CATEGORIES: Category[] = [
  {
    title: "Problema y objetivo",
    sub: "Qué dolor resuelve y cómo se mide el éxito",
    questions: [
      {
        text: "¿Qué dolor o fricción existe hoy que este producto resuelve?",
        help: "Describe el problema que la gente tiene HOY, antes de que exista tu producto. No describas tu solución, describe el dolor.",
        example:
          "Los usuarios pierden 20 minutos diarios buscando qué eventos hay esta semana porque la info está repartida en 5 páginas distintas.",
      },
      {
        text: "¿Quién sufre este problema y cómo lo resuelve actualmente (workaround, otra herramienta, o nada)?",
        help: "Nombra quién sufre el problema y qué hace hoy para resolverlo, aunque sea una solución mala o manual.",
        example: "Personas de 25-45 años que buscan planes; hoy revisan el Instagram de cada venue uno por uno.",
      },
      {
        text: '¿Cómo sabrás que el problema está resuelto? Define una métrica concreta, no una sensación ("que se vea bien" no cuenta).',
        help: "Un número medible que puedas trackear, no una opinión subjetiva.",
        example: '% de usuarios que hacen click en "comprar entrada" desde la agenda en su primera visita.',
      },
      {
        text: "¿Por qué ahora? ¿Qué cambió que hace de este el momento correcto para construirlo?",
        help: "Qué cambió en el mercado, la tecnología o el comportamiento del usuario que hace que este sea el momento.",
        example: "Post-pandemia la demanda de planes presenciales creció, pero no hay un agregador local confiable.",
      },
    ],
  },
  {
    title: "Usuarios y casos de uso",
    sub: "Perfiles concretos y jobs-to-be-done",
    questions: [
      {
        text: 'Describe 1-3 perfiles de usuario concretos (rol, contexto, nivel técnico). Evita "todo el mundo".',
        help: "Da rol, contexto de uso y nivel técnico. Entre más específico, mejor decides features después.",
        example: "Ana, 28 años, freelancer, revisa el celular los viernes para planear su fin de semana; no técnica.",
      },
      {
        text: '¿Qué "trabajo" (job-to-be-done) viene a hacer cada perfil con el producto?',
        help: 'Completa la frase: "Cuando ___, quiero ___, para ___".',
        example: "Cuando es viernes, quiero ver qué hay esta semana cerca de mí, para decidir un plan sin buscar en 5 apps.",
      },
      {
        text: "¿Qué les frustra hoy de las alternativas que usan actualmente?",
        help: 'Sé específico sobre la limitación de cada alternativa, no solo "son malas".',
        example: "Instagram no permite filtrar por fecha ni categoría; Eventbrite solo muestra eventos con boletería propia.",
      },
    ],
  },
  {
    title: "Alcance (in / out)",
    sub: "Qué entra en esta versión y qué explícitamente no",
    questions: [
      {
        text: "¿Qué SÍ entra en esta primera versión?",
        help: "Lista concreta de funciones, no un objetivo vago.",
        example: "Ver agenda semanal, filtrar por disciplina, ver el detalle de cada evento.",
      },
      {
        text: "¿Qué NO entra, aunque parezca fácil o tentador de agregar?",
        help: "Sé explícito aunque suene obvio — esto es lo que más previene que el proyecto se infle.",
        example: "No habrá compra de entradas dentro de la app, solo un enlace externo al organizador.",
      },
      {
        text: "¿Qué restricción de tiempo o presupuesto está definiendo este alcance?",
        help: "El alcance real siempre lo define el recurso más escaso: tiempo, dinero o gente.",
        example: "MVP en 3 semanas con un solo developer, $0 de presupuesto de infraestructura.",
      },
    ],
  },
  {
    title: "Funcionalidades (MoSCoW)",
    sub: "Priorizadas: must / should / could / won't",
    questions: [
      {
        text: "Must have — ¿sin qué el producto no tiene sentido lanzarlo?",
        help: "Si falta esto, no hay producto. Sé austero: no todo cabe aquí.",
        example: "Ver la lista de eventos de la semana actual.",
      },
      {
        text: "Should have — ¿qué es importante pero no bloquea el lanzamiento?",
        help: "Mejora la experiencia pero el producto funciona sin ello el día 1.",
        example: "Filtrar eventos por categoría o disciplina.",
      },
      {
        text: "Could have — ¿qué sería un plus si sobra tiempo?",
        help: "Nice-to-have real: si no llega a tiempo, no pasa nada.",
        example: "Guardar eventos como favoritos.",
      },
      {
        text: "Won't have (por ahora) — ¿qué queda descartado explícitamente para esta versión?",
        help: "Decisiones que ya tomaste de NO construir, para que nadie las de por sentado.",
        example: "Sistema de reservas propio, login de usuarios, notificaciones push.",
      },
    ],
  },
  {
    title: "Modelo de datos / contenido",
    sub: "Entidades, campos y origen de los datos",
    questions: [
      {
        text: "¿Qué entidades principales maneja el producto? (ej. usuario, tarea, pedido)",
        help: 'Una ENTIDAD es un tipo de objeto sobre el que guardas información — se vuelve una tabla en la base de datos (cada instancia es una fila). Pregúntate: "¿de qué necesito una lista?"',
        example: "En una agenda de eventos: Evento, Lugar, Categoría, Sesión, Artista.",
      },
      {
        text: "Para la entidad más importante, ¿qué campos o atributos tiene?",
        help: "Un ATRIBUTO es un dato específico de esa entidad — se vuelve una columna de la tabla.",
        example: "La entidad Evento tiene: título, descripción, fecha_inicio, lugar, imagen, precio.",
      },
      {
        text: "¿De dónde vienen los datos? (formulario manual, API externa, scraping, importación, generado por IA)",
        help: "¿Quién los escribe y cómo llegan al sistema? No hay respuesta incorrecta, pero debe ser explícita porque cambia todo el diseño técnico.",
        example: "Un administrador los carga manualmente cada semana en un panel/formulario.",
      },
    ],
  },
  {
    title: "Flujos clave",
    sub: "Los 2-3 recorridos de usuario que más importan",
    questions: [
      {
        text: "Flujo 1 — describe paso a paso el recorrido más importante del usuario.",
        help: "El camino feliz: desde que el usuario llega hasta que logra su objetivo, paso por paso.",
        example:
          'Abre la web → ve la agenda de la semana → filtra por música → click en un evento → ve detalle → click en "comprar" (va a página externa).',
      },
      {
        text: "Flujo 2 — describe otro recorrido crítico (puede ser de error, cancelación o un caso límite).",
        help: "Qué pasa cuando algo no sale como se espera.",
        example: "Usuario busca una semana sin eventos → ve un estado vacío con sugerencia de otra fecha.",
      },
      {
        text: "Flujo 3 (opcional) — ¿hay un tercer recorrido relevante que valga la pena documentar?",
        help: "Solo si aplica; no fuerces un tercer flujo si no existe.",
        example: "Un organizador solicita agregar su evento a la agenda vía un formulario público.",
      },
    ],
  },
  {
    title: "Restricciones técnicas y de negocio",
    sub: "Presupuesto, stack, integraciones, cumplimiento legal",
    questions: [
      {
        text: "¿Hay stack, hosting o integraciones obligatorias?",
        help: "Cualquier cosa que ya esté decidida y no sea negociable.",
        example: "Debe ser un sitio estático en GitHub Pages, sin backend propio; usar Supabase para los datos.",
      },
      {
        text: "¿Hay restricciones de presupuesto o tiempo de entrega?",
        help: 'Números concretos, no "lo antes posible".',
        example: "$0 de presupuesto de infraestructura, lanzamiento en 2 semanas.",
      },
      {
        text: "¿Aplica algún requisito legal o de cumplimiento? (datos personales, pagos, edad mínima, etc.)",
        help: "Piensa en privacidad, datos de menores, procesamiento de pagos.",
        example: "Si guardas emails de usuarios, necesitas política de privacidad y opción de darse de baja.",
      },
    ],
  },
  {
    title: "Criterios de aceptación",
    sub: "Cómo sabés que cada feature está terminada y correcta",
    questions: [
      {
        text: '¿Cómo defines "terminada y correcta" para la feature más importante? (formato Given/When/Then si aplica)',
        help: "Formato recomendado: Dado [contexto], cuando [acción], entonces [resultado esperado].",
        example: 'Dado un usuario en la agenda, cuando filtra por "danza", entonces solo ve eventos de esa categoría.',
      },
      {
        text: "¿Qué pruebas o validaciones debe pasar antes de considerarse lista para producción?",
        help: "Piensa en performance, casos límite y validaciones de datos.",
        example: "La lista de eventos carga en menos de 2s en móvil; el filtro no rompe si no hay resultados.",
      },
    ],
  },
  {
    title: "No-objetivos / riesgos conocidos",
    sub: "Qué decidiste no resolver y qué podría salir mal",
    questions: [
      {
        text: "¿Qué decidiste explícitamente NO resolver en este producto, y por qué?",
        help: 'Diferente del "alcance": aquí es sobre problemas reales que decides ignorar a propósito.',
        example: "No vamos a resolver la venta de entradas ni el pago, solo redirigir al organizador.",
      },
      {
        text: "¿Qué podría salir mal? (riesgo técnico, de adopción, de negocio, legal)",
        help: "Nombra el riesgo más probable o más caro, no una lista genérica.",
        example: "Que los organizadores no actualicen su info a tiempo y la agenda quede desactualizada.",
      },
    ],
  },
  {
    title: "Métricas de éxito post-launch",
    sub: "Qué vas a mirar en la primera semana / mes",
    questions: [
      {
        text: "¿Qué mirarás en la primera semana para saber si el producto funcionó?",
        help: "Métricas tempranas de tracción, no de negocio maduro.",
        example: 'Visitas únicas, clicks en "comprar entrada".',
      },
      {
        text: "¿Qué mirarás al primer mes?",
        help: "Métricas de retención o recurrencia.",
        example: "% de usuarios que vuelven a entrar una segunda semana.",
      },
      {
        text: "¿Cuál es el número o umbral concreto que definiría éxito vs. fracaso?",
        help: "Un número que, si no se alcanza, te haría replantear el producto.",
        example: "Si menos del 10% de visitantes hace click en un evento en el primer mes, replantear la propuesta de valor.",
      },
    ],
  },
].map((cat, ci) => ({
  ...cat,
  questions: cat.questions.map((q, qi) => ({ ...q, id: `${ci}-${qi}` })),
}));

export const TOTAL_QUESTIONS = CATEGORIES.reduce((acc, c) => acc + c.questions.length, 0);
