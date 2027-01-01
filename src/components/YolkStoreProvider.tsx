"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { assetPath, getBulkDiscountRate } from "@/lib/format";
import { CartItem } from "@/types/yolk";

const CART_STORAGE_KEY = "fang_cart_v1";

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
}

interface StoreContextValue {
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
  showToast: (title: string, description?: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function YolkStoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const showToast = useCallback((title: string, description?: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as CartItem[];
        setCart(
          parsed.map((item) => ({
            ...item,
            image: assetPath(item.image),
          }))
        );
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
      // ignore storage errors
    }
  }, [cart, hydrated]);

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
    <StoreContext.Provider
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
        showToast,
      }}
    >
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-[100] flex flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex min-w-[240px] max-w-sm items-start gap-3 border border-ink bg-ink px-4 py-3 text-white shadow-xl"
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
    </StoreContext.Provider>
  );
}

export function useYolkStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useYolkStore harus dipakai di dalam YolkStoreProvider");
  }
  return ctx;
}
