"use client";

export type DemoLead = {
  id: string;
  createdAt: string;
  sector: "motor" | "nutrition";
  kind: "quote" | "booking" | "nutrition";
  title: string;
  detail: string;
};

const key = "web-agency-demo-leads";

export function readLeads(): DemoLead[] {
  try { return JSON.parse(localStorage.getItem(key) ?? "[]") as DemoLead[]; } catch { return []; }
}

export function createLead(lead: Omit<DemoLead, "id" | "createdAt">) {
  const next = [{ ...lead, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...readLeads()].slice(0, 30);
  localStorage.setItem(key, JSON.stringify(next));
  window.dispatchEvent(new Event("web-agency-lead-created"));
}

export function clearLeads() {
  localStorage.removeItem(key);
  window.dispatchEvent(new Event("web-agency-lead-created"));
}
