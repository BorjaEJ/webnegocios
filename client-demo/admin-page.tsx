"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { clearLeads, readLeads, type DemoLead } from "../lead-store";

type Sector = "motor" | "nutrition" | "languages";

const sectorDefaults: Record<Sector, { name: string; accent: string; label: string; headline: string; tool: string }> = {
  motor: { name: "Estudio Motor", accent: "#7c3aed", label: "ELECTRÓNICA DEL AUTOMÓVIL", headline: "Precisión que se siente.", tool: "Simulador" },
  nutrition: { name: "Alba Nutrición", accent: "#315d4e", label: "NUTRICIÓN CLÍNICA", headline: "Comer bien. Vivir mejor.", tool: "Guía" },
  languages: { name: "Atelier Lingua", accent: "#f07867", label: "ACADEMIA DE IDIOMAS", headline: "El idioma se vive.", tool: "Orientación de nivel" },
};

export default function AdminPage() {
  const [sector, setSector] = useState<Sector>("motor");
  const [name, setName] = useState("Estudio Motor");
  const [accent, setAccent] = useState("#7c3aed");
  const [accentText, setAccentText] = useState("#7c3aed");
  const [booking, setBooking] = useState(true);
  const [whatsapp, setWhatsapp] = useState(true);
  const [simulator, setSimulator] = useState(true);
  const [leads, setLeads] = useState<DemoLead[]>([]);

  useEffect(() => {
    const refresh = () => setLeads(readLeads());
    refresh(); window.addEventListener("web-agency-lead-created", refresh);
    return () => window.removeEventListener("web-agency-lead-created", refresh);
  }, []);

  const config = useMemo(() => ({ sector, name: name.trim() || sectorDefaults[sector].name, accent, booking, whatsapp, simulator }), [accent, booking, name, sector, simulator, whatsapp]);
  const url = useMemo(() => `${sector === "motor" ? "/" : sector === "nutrition" ? "/nutricion" : "/academia-idiomas.html"}?demo=${encodeURIComponent(JSON.stringify(config))}`, [config, sector]);
  const saveProposal = () => localStorage.setItem("web-agency-demo-config", JSON.stringify(config));
  const copyProposal = async () => { saveProposal(); await navigator.clipboard.writeText(`${window.location.origin}${url}`); };
  const chooseSector = (next: Sector) => { const nextConfig = sectorDefaults[next]; setSector(next); setName(nextConfig.name); setAccent(nextConfig.accent); setAccentText(nextConfig.accent); };
  const toggle = (label: string, value: boolean, onClick: () => void) => <button type="button" className={value ? "toggle on" : "toggle"} onClick={onClick}><span><b>{label}</b><small>{value ? "Activo en la demo" : "Oculto"}</small></span><i /></button>;

  return <main className="admin">
    <aside className="admin-side"><div className="admin-brand"><span>W</span> WEB AGENCY</div><p>CONFIGURADOR EN REUNIÓN</p><div className="side-note"><b>Demo preparada</b><span>Configura y abre una propuesta en minutos.</span></div></aside>
    <section className="admin-main">
      <header><div><p className="admin-kicker">NUEVA PROPUESTA</p><h1>Construye una demo<br />que el cliente <em>quiera enseñar.</em></h1></div><div className="admin-actions"><button type="button" className="save-demo" onClick={saveProposal}>Guardar configuración</button><button type="button" className="copy-demo" onClick={copyProposal}>Copiar enlace</button><a className="open-demo" onClick={saveProposal} href={url} target="_blank" rel="noreferrer">Abrir demo ↗</a></div></header>
      <div className="admin-grid">
        <section className="admin-card"><h2>Identidad</h2>
          <label>Sector<select value={sector} onChange={event => chooseSector(event.target.value as Sector)}><option value="motor">Electrónica de automóvil</option><option value="nutrition">Nutrición</option><option value="languages">Academia de idiomas</option></select></label>
          <label>Nombre del negocio<input value={name} onChange={event => setName(event.target.value)} /></label>
          <label>Color principal<span className="color-control"><input aria-label="Selector de color principal" type="color" value={accent} onChange={event => { setAccent(event.target.value); setAccentText(event.target.value); }} /><input aria-label="Código hexadecimal del color principal" value={accentText} maxLength={7} onChange={event => { const value = event.target.value; if (/^#[0-9a-fA-F]{0,6}$/.test(value)) { setAccentText(value); if (/^#[0-9a-fA-F]{6}$/.test(value)) setAccent(value); } }} /></span></label>
        </section>
        <section className="admin-card"><h2>Conversión</h2>{toggle(sector === "languages" ? "Clase de prueba" : "Reserva de cita", booking, () => setBooking(!booking))}{toggle("WhatsApp", whatsapp, () => setWhatsapp(!whatsapp))}{toggle(sectorDefaults[sector].tool, simulator, () => setSimulator(!simulator))}</section>
        <section className="live-preview" style={{ "--accent": accent } as CSSProperties}><span className="preview-tag">VISTA PREVIA</span><p>{sectorDefaults[sector].label}</p><h2>{name || "Tu negocio"}</h2><h3>{sectorDefaults[sector].headline}</h3><div className="preview-modules">{booking && <span>{sector === "languages" ? "Prueba" : "Citas"}</span>}{whatsapp && <span>WhatsApp</span>}{simulator && <span>{sectorDefaults[sector].tool}</span>}</div></section>
        <section className="admin-card lead-card"><div className="card-title-row"><h2>Leads de la demo</h2>{leads.length > 0 && <button type="button" onClick={() => { clearLeads(); setLeads([]); }}>Limpiar</button>}</div>{leads.length === 0 ? <p className="card-copy">Las solicitudes realizadas desde las demos aparecerán aquí.</p> : <div className="lead-list">{leads.map((lead) => <article key={lead.id}><b>{lead.title}</b><span>{lead.detail}</span><small>{lead.sector === "motor" ? "Taller" : "Nutrición"} · {new Date(lead.createdAt).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" })}</small></article>)}</div>}</section>
      </div>
    </section>
  </main>;
}
