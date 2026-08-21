export type Plan = "basic" | "standard" | "pro";

export const PLANS: Record<Plan, { name: string; limit: number; priceCents: number }> = {
  basic: { name: "Básico", limit: 20, priceCents: 299 },
  standard: { name: "Estándar", limit: 50, priceCents: 499 },
  pro: { name: "Pro", limit: 100, priceCents: 799 },
};
