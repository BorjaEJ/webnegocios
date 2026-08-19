"use client";

import { FormEvent, useState } from "react";
import { createLead } from "./lead-store";

export function ConversionTools() {
  const [quote, setQuote] = useState(false);
  const [booking, setBooking] = useState(false);
  function submit(e: FormEvent<HTMLFormElement>, kind: "quote" | "booking") {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    const vehicle = String(values.get("vehicle") ?? values.get("model") ?? "Vehículo sin detallar");
    const interest = String(values.get("interest") ?? values.get("day") ?? "Consulta");
    createLead({ sector: "motor", kind, title: kind === "quote" ? `Propuesta: ${vehicle}` : `Cita: ${String(values.get("name") ?? "Cliente")}`, detail: `${interest} · ${vehicle}` });
    kind === "quote" ? setQuote(true) : setBooking(true);
  }
  return <>
    <section id="simulador" data-demo-module="simulator" className="simulator shell"><div><p className="eyebrow"><span /> SIMULADOR ORIENTATIVO</p><h2>Tu coche.<br />Tu <em>potencial.</em></h2><p className="booking-copy">Selecciona tu vehículo para preparar una propuesta técnica. La potencia final y la viabilidad siempre se validan en diagnóstico.</p></div><form className="tool-card" onSubmit={(e) => submit(e, "quote")}>{quote ? <Result title="Propuesta preparada" text="La solicitud ya aparece en el panel de la demo." reset={() => setQuote(false)} /> : <><label>Marca<select name="brand" defaultValue=""><option disabled value="">Selecciona marca</option><option>BMW</option><option>Mercedes-Benz</option><option>Audi</option><option>Volkswagen</option><option>Otro</option></select></label><label>Modelo y motor<input name="model" required placeholder="Ej. 320d 190 CV · 2020" /></label><label>Interés<select name="interest" defaultValue=""><option disabled value="">Elige una opción</option><option>Stage 1</option><option>Stage 2</option><option>Diagnóstico / revisión</option></select></label><button className="button button-primary" type="submit">Ver propuesta <span>→</span></button></>}</form></section>
    <section id="reserva" data-demo-module="booking" className="booking shell"><div><p className="eyebrow"><span /> RESERVA TU CITA</p><h2>Elige el mejor<br />momento para<br /><em>hablar.</em></h2><p className="booking-copy">Cuéntanos tu vehículo y te confirmamos la disponibilidad.</p><a data-demo-module="whatsapp" className="whatsapp" href="https://wa.me/?text=Hola%2C%20quiero%20consultar%20una%20cita%20para%20mi%20veh%C3%ADculo." target="_blank" rel="noreferrer">◔ Escribir por WhatsApp</a></div><form className="tool-card" onSubmit={(e) => submit(e, "booking")}>{booking ? <Result title="Solicitud recibida" text="La solicitud ya aparece en el panel de la demo." reset={() => setBooking(false)} /> : <><label>Nombre<input name="name" required placeholder="Tu nombre" /></label><label>Vehículo o consulta<input name="vehicle" required placeholder="Ej. BMW 320d · diagnóstico" /></label><div className="tool-grid"><label>Día<select name="day" defaultValue=""><option disabled value="">Elige día</option><option>Lunes</option><option>Martes</option><option>Miércoles</option><option>Jueves</option><option>Viernes</option></select></label><label>Horario<select name="time" defaultValue=""><option disabled value="">Preferencia</option><option>Mañana</option><option>Tarde</option></select></label></div><button className="button button-primary" type="submit">Solicitar cita <span>→</span></button></>}</form></section>
  </>;
}

function Result({ title, text, reset }: { title: string; text: string; reset: () => void }) { return <div className="tool-result"><b>{title}</b><p>{text}</p><button type="button" onClick={reset}>Hacer otra consulta</button></div>; }
