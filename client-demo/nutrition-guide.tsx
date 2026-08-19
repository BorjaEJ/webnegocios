"use client";
import { useState } from "react";
import { createLead } from "./lead-store";
const goals = ["Mejorar hábitos", "Digestión", "Pérdida de peso", "Nutrición deportiva"];
export function NutritionGuide() {
  const [goal, setGoal] = useState<string | null>(null); const [email, setEmail] = useState(""); const [sent, setSent] = useState(false);
  const send = () => { if (!goal || !email.includes("@")) return; createLead({ sector: "nutrition", kind: "nutrition", title: `Orientación: ${goal}`, detail: email }); setSent(true); };
  return <section id="guia" data-demo-module="simulator" className="nutrition-guide shell"><div><p className="eyebrow"><span /> EMPIEZA AQUÍ</p><h2>¿Qué te gustaría<br /><em>mejorar?</em></h2><p>Elige una prioridad y te orientamos hacia el acompañamiento que más sentido tiene.</p></div><div className="guide-card">{!goal ? <div className="goal-list">{goals.map((item) => <button key={item} onClick={() => setGoal(item)}><span>{item}</span><b>→</b></button>)}</div> : sent ? <div className="guide-result"><b>Gracias por contarnos tu objetivo.</b><p>La solicitud ya aparece en el panel de la demo para confirmar una primera cita.</p><button onClick={() => { setGoal(null); setEmail(""); setSent(false); }}>Empezar de nuevo</button></div> : <div className="guide-result"><small>OBJETIVO SELECCIONADO</small><b>{goal}</b><p>Déjanos tu email y te propondremos un primer paso claro.</p><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="tu@email.com" /><button className="button button-primary" onClick={send}>Solicitar orientación <span>→</span></button><button className="link-button" onClick={() => setGoal(null)}>Cambiar objetivo</button></div>}</div></section>;
}
