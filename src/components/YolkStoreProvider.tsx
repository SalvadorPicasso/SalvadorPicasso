"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { INITIAL_ORDERS } from "@/data/catalog";
import { assetPath, getBulkDiscountRate } from "@/lib/format";
import { CartItem, Order } from "@/types/yolk";

const CART_STORAGE_KEY = "yolk_cart_v2";
const ORDERS_STORAGE_KEY = "yolk_orders_v2";

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
}

interface YolkStoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartDiscount: number;
  cartTotal: number;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: CartItem) => void;
  updateCartQty: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  orders: Order[];
  isLoadingOrders: boolean;
  refreshOrders: () => Promise<void>;
  upsertOrderLocal: (order: Order) => void;
  findOrder: (orderId: string) => Order | undefined;
  showToast: (title: string, description?: string) => void;
}

const YolkStoreContext = createContext<YolkStoreContextValue | null>(null);

export function YolkStoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const showToast = useCallback((title: string, description?: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const refreshOrders = useCallback(async () => {
    setIsLoadingOrders(true);
    try {
      const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (savedOrders) {
        const parsed = JSON.parse(savedOrders) as Order[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setOrders(parsed);
        }
      } else {
        setOrders(INITIAL_ORDERS);
      }
    } catch {
      setOrders(INITIAL_ORDERS);
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart) as CartItem[];
        setCart(
          parsedCart.map((item) => ({
            ...item,
            image: assetPath(item.image),
          }))
        );
      }
      const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (savedOrders) {
        setOrders(JSON.parse(savedOrders));
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders, hydrated]);

  const addToCart = useCallback(
    (item: CartItem) => {
      setCart((prev) => {
        const idx = prev.findIndex((c) => c.key === item.key);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + item.quantity,
          };
          return updated;
        }
        return [...prev, item];
      });
      setCartOpen(true);
      showToast("Ditambahkan ke keranjang", `${item.name} — Ukuran ${item.size}`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity } : item))
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const upsertOrderLocal = useCallback((order: Order) => {
    setOrders((prev) => {
      const next = [order, ...prev.filter((o) => o.id !== order.id)];
      return next.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    });
  }, []);

  const findOrder = useCallback(
    (orderId: string) =>
      orders.find((o) => o.id.toLowerCase() === orderId.toLowerCase()),
    [orders]
  );

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const discountRate = useMemo(() => getBulkDiscountRate(cartCount), [cartCount]);
  const cartDiscount = useMemo(
    () => Math.round(cartSubtotal * discountRate),
    [cartSubtotal, discountRate]
  );
  const cartTotal = cartSubtotal - cartDiscount;

  return (
    <YolkStoreContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        cartDiscount,
        cartTotal,
        isCartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        orders,
        isLoadingOrders,
        refreshOrders,
        upsertOrderLocal,
        findOrder,
        showToast,
      }}
    >
      {children}
      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-[100] flex flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex min-w-[260px] max-w-sm items-start gap-3 border border-ink bg-ink px-4 py-3 text-white shadow-xl"
          >
            <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-yolk" />
            <div className="min-w-0">
              <p className="text-sm font-medium leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-zinc-300">{toast.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </YolkStoreContext.Provider>
  );
}

export function useYolkStore() {
  const ctx = useContext(YolkStoreContext);
  if (!ctx) {
    throw new Error("useYolkStore harus dipakai di dalam YolkStoreProvider");
  }
  return ctx;
}
