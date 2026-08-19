const motorTools = [
  ["01", "Diagnóstico guiado", "El visitante llega con vehículo, motor e interés ya definidos."],
  ["02", "Conversación inmediata", "Una acción clara para pedir propuesta o hablar por WhatsApp."],
  ["03", "Reserva cualificada", "La cita parte de una necesidad concreta, no de un formulario vacío."],
];

const nutritionTools = [
  ["01", "Objetivo personal", "La persona elige qué quiere mejorar antes de solicitar una cita."],
  ["02", "Acompañamiento claro", "El recorrido explica método, confianza y siguiente paso sin presión."],
  ["03", "Primera cita", "Una petición simple que convierte interés en una conversación real."],
];

export function BusinessStack({ sector }: { sector: "motor" | "nutrition" }) {
  const tools = sector === "motor" ? motorTools : nutritionTools;
  return <section className={`business-stack ${sector === "motor" ? "business-stack-dark" : "business-stack-light"}`}>
    <div className="shell">
      <p className="eyebrow"><span /> DISEÑADA PARA CONVERTIR</p>
      <div className="business-stack-heading"><h2>Una web que no solo<br /><em>se ve bien.</em></h2><p>La experiencia guía, aclara y facilita el siguiente paso para cada cliente.</p></div>
      <div className="business-stack-grid">{tools.map(([number, title, copy]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}</div>
    </div>
  </section>;
}
