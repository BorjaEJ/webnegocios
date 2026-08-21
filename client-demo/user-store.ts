import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Plan } from "./plans";

// Same file-backed pattern as adapta-store.ts — fine at demo/low-volume scale,
// not safe under concurrent writes at real traffic. Migrate to a real DB first.
const DATA_FILE = path.join(process.cwd(), "data", "adapta-accounts.json");

export type User = { id: string; email: string; name?: string; stripeCustomerId?: string; createdAt: number };
export type Subscription = { userId: string; stripeSubscriptionId: string; plan: Plan; status: "active" | "canceled" | "past_due" | "unpaid" };
type Session = { userId: string; expiresAt: number };

export type SessionNote = { id: string; date: string; note: string; createdAt: number };
export type Appointment = { id: string; name: string; childName: string; phone: string; email: string; date: string; notes: string; createdAt: number };

type AccountsStore = {
  users: Record<string, User>;
  usersByEmail: Record<string, string>;
  sessions: Record<string, Session>;
  subscriptions: Record<string, Subscription>;
  usage: Record<string, number>;
  credits: Record<string, number>;
  clientSessions: Record<string, SessionNote[]>;
  guidelines: Record<string, string>;
  appointments: Appointment[];
  adminPasswords: Record<string, string>;
};

function emptyStore(): AccountsStore {
  return { users: {}, usersByEmail: {}, sessions: {}, subscriptions: {}, usage: {}, credits: {}, clientSessions: {}, guidelines: {}, appointments: [], adminPasswords: {} };
}

async function readStore(): Promise<AccountsStore> {
  try {
    return { ...emptyStore(), ...JSON.parse(await fs.readFile(DATA_FILE, "utf8")) } as AccountsStore;
  } catch {
    return emptyStore();
  }
}

async function writeStore(store: AccountsStore): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(store), "utf8");
}

export function isAdminEmail(email: string): boolean {
  const admins = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return admins.includes(email.toLowerCase());
}

export function periodKey(date = new Date()): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export async function getOrCreateUserByEmail(email: string): Promise<User> {
  const store = await readStore();
  const existingId = store.usersByEmail[email];
  if (existingId && store.users[existingId]) return store.users[existingId];
  const user: User = { id: randomUUID(), email, createdAt: Date.now() };
  store.users[user.id] = user;
  store.usersByEmail[email] = user.id;
  await writeStore(store);
  return user;
}

export async function getUserById(userId: string): Promise<User | null> {
  const store = await readStore();
  return store.users[userId] ?? null;
}

export async function createSession(userId: string, ttlMs = 1000 * 60 * 60 * 24 * 30): Promise<string> {
  const store = await readStore();
  const sessionId = randomUUID();
  store.sessions[sessionId] = { userId, expiresAt: Date.now() + ttlMs };
  await writeStore(store);
  return sessionId;
}

export async function getUserBySession(sessionId: string | undefined): Promise<User | null> {
  if (!sessionId) return null;
  const store = await readStore();
  const session = store.sessions[sessionId];
  if (!session || session.expiresAt < Date.now()) return null;
  return store.users[session.userId] ?? null;
}

export async function deleteSession(sessionId: string): Promise<void> {
  const store = await readStore();
  delete store.sessions[sessionId];
  await writeStore(store);
}

export async function setStripeCustomer(userId: string, customerId: string): Promise<void> {
  const store = await readStore();
  const user = store.users[userId];
  if (user) {
    user.stripeCustomerId = customerId;
    await writeStore(store);
  }
}

export async function findUserByStripeCustomer(customerId: string): Promise<User | null> {
  const store = await readStore();
  return Object.values(store.users).find((u) => u.stripeCustomerId === customerId) ?? null;
}

export async function upsertSubscription(sub: Subscription): Promise<void> {
  const store = await readStore();
  store.subscriptions[sub.userId] = sub;
  await writeStore(store);
}

export async function getSubscription(userId: string): Promise<Subscription | null> {
  const store = await readStore();
  return store.subscriptions[userId] ?? null;
}

export async function getUsage(userId: string): Promise<number> {
  const store = await readStore();
  return store.usage[`${userId}:${periodKey()}`] ?? 0;
}

export async function incrementUsage(userId: string): Promise<number> {
  const store = await readStore();
  const key = `${userId}:${periodKey()}`;
  const next = (store.usage[key] ?? 0) + 1;
  store.usage[key] = next;
  await writeStore(store);
  return next;
}

export async function getCredits(userId: string): Promise<number> {
  const store = await readStore();
  return store.credits[userId] ?? 0;
}

export async function addCredits(userId: string, amount = 1): Promise<void> {
  const store = await readStore();
  store.credits[userId] = (store.credits[userId] ?? 0) + amount;
  await writeStore(store);
}

export async function consumeCredit(userId: string): Promise<void> {
  const store = await readStore();
  store.credits[userId] = Math.max(0, (store.credits[userId] ?? 0) - 1);
  await writeStore(store);
}

export async function listUsers(): Promise<User[]> {
  const store = await readStore();
  return Object.values(store.users).sort((a, b) => b.createdAt - a.createdAt);
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const store = await readStore();
  const id = store.usersByEmail[email.trim().toLowerCase()];
  return id ? store.users[id] ?? null : null;
}

export async function registerClient(email: string, name: string): Promise<User> {
  const trimmedEmail = email.trim().toLowerCase();
  const store = await readStore();
  const existingId = store.usersByEmail[trimmedEmail];
  if (existingId && store.users[existingId]) {
    if (name) store.users[existingId].name = name;
    await writeStore(store);
    return store.users[existingId];
  }
  const user: User = { id: randomUUID(), email: trimmedEmail, name: name || undefined, createdAt: Date.now() };
  store.users[user.id] = user;
  store.usersByEmail[trimmedEmail] = user.id;
  await writeStore(store);
  return user;
}

export async function getClientArea(userId: string): Promise<{ sessions: SessionNote[]; guidelines: string }> {
  const store = await readStore();
  return { sessions: (store.clientSessions[userId] ?? []).sort((a, b) => b.createdAt - a.createdAt), guidelines: store.guidelines[userId] ?? "" };
}

export async function addSessionNote(userId: string, date: string, note: string): Promise<void> {
  const store = await readStore();
  const list = store.clientSessions[userId] ?? [];
  list.push({ id: randomUUID(), date, note, createdAt: Date.now() });
  store.clientSessions[userId] = list;
  await writeStore(store);
}

export async function setGuidelines(userId: string, text: string): Promise<void> {
  const store = await readStore();
  store.guidelines[userId] = text;
  await writeStore(store);
}

export async function listAppointments(): Promise<Appointment[]> {
  const store = await readStore();
  return [...store.appointments].sort((a, b) => a.date.localeCompare(b.date));
}

export async function addAppointment(name: string, childName: string, phone: string, email: string, date: string, notes: string): Promise<Appointment> {
  const store = await readStore();
  const appt: Appointment = { id: randomUUID(), name, childName, phone, email, date, notes, createdAt: Date.now() };
  store.appointments.push(appt);
  await writeStore(store);
  return appt;
}

export async function deleteAppointment(id: string): Promise<void> {
  const store = await readStore();
  store.appointments = store.appointments.filter((a) => a.id !== id);
  await writeStore(store);
}

export async function updateAppointmentEmail(id: string, email: string): Promise<void> {
  const store = await readStore();
  const appt = store.appointments.find((a) => a.id === id);
  if (appt) appt.email = email;
  await writeStore(store);
}

export async function updateAppointment(
  id: string,
  patch: Pick<Appointment, "name" | "childName" | "phone" | "email" | "date" | "notes">
): Promise<Appointment | null> {
  const store = await readStore();
  const appt = store.appointments.find((a) => a.id === id);
  if (!appt) return null;
  Object.assign(appt, patch);
  await writeStore(store);
  return appt;
}

export async function getAdminPasswordHash(email: string): Promise<string | null> {
  const store = await readStore();
  return store.adminPasswords[email.trim().toLowerCase()] ?? null;
}

export async function setAdminPasswordHash(email: string, hash: string): Promise<void> {
  const store = await readStore();
  store.adminPasswords[email.trim().toLowerCase()] = hash;
  await writeStore(store);
}
