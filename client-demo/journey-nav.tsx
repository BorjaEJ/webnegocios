type SectionLinks = { services: string; process: string; action: string; actionHref: string };

const links: Record<"motor" | "nutrition", SectionLinks> = {
  motor: { services: "Servicios", process: "El método", action: "Simulador", actionHref: "#simulador" },
  nutrition: { services: "El método", process: "Acompañamiento", action: "Encontrar mi enfoque", actionHref: "#guia" },
};

/** Direct navigation replaces the interruptive panels of the first prototype. */
export function JourneyNav({ sector }: { sector: "motor" | "nutrition" }) {
  const copy = links[sector];
  return <>
    <div className="nav-links journey-links">
      <a href="#servicios">{copy.services}</a>
      <a href={sector === "motor" ? "#proceso" : "#acompanamiento"}>{copy.process}</a>
      <a href={copy.actionHref}>{copy.action}</a>
    </div>
    <a className="nav-cta journey-cta" href={sector === "motor" ? "#reserva" : "#cita"}>{sector === "motor" ? "Reservar cita" : "Primera cita"} <span>↗</span></a>
  </>;
}
