import fs from "node:fs";
import path from "node:path";
import { INITIAL_ORDERS } from "@/data/catalog";
import { Order } from "@/types/yolk";

const DATA_DIR = path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

let memoryFallback: Order[] | null = null;

function ensureStore(): Order[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(ORDERS_FILE)) {
      fs.writeFileSync(ORDERS_FILE, JSON.stringify(INITIAL_ORDERS, null, 2), "utf8");
      return structuredClone(INITIAL_ORDERS);
    }
    const raw = fs.readFileSync(ORDERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback to in-memory store for read-only environments
  }
  if (!memoryFallback) {
    memoryFallback = structuredClone(INITIAL_ORDERS);
  }
  return memoryFallback;
}

function saveStore(orders: Order[]): void {
  memoryFallback = orders;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf8");
  } catch {
    // Ignore write failure on read-only serverless fs
  }
}

export function listOrders(): Order[] {
  const orders = ensureStore();
  return [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getOrder(id: string): Order | undefined {
  const orders = ensureStore();
  return orders.find((o) => o.id.toLowerCase() === id.toLowerCase());
}

export function createOrder(order: Order): Order {
  const orders = ensureStore();
  const next = [order, ...orders.filter((o) => o.id !== order.id)];
  saveStore(next);
  return order;
}

export function updateOrder(id: string, updater: (prev: Order) => Order): Order | undefined {
  const orders = ensureStore();
  const idx = orders.findIndex((o) => o.id.toLowerCase() === id.toLowerCase());
  if (idx === -1) return undefined;
  const updated = updater(orders[idx]);
  orders[idx] = updated;
  saveStore(orders);
  return updated;
}
