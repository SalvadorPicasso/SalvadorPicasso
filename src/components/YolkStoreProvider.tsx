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
import { INITIAL_MEMBERS, INITIAL_OFFERS } from "@/data/members";
import { assetPath, getBulkDiscountRate } from "@/lib/format";
import { CartItem, Member, Offer, Order } from "@/types/yolk";

const CART_STORAGE_KEY = "yolk_cart_v2";
const ORDERS_STORAGE_KEY = "yolk_orders_v2";
const MEMBERS_STORAGE_KEY = "yolk_members_v1";
const OFFERS_STORAGE_KEY = "yolk_offers_v1";
const SESSION_STORAGE_KEY = "yolk_session_member_id_v1";

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  whatsapp: string;
  teamName?: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
  member?: Member;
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
  // Members & Auth
  members: Member[];
  currentUser: Member | null;
  login: (email: string, password: string) => AuthResult;
  register: (input: RegisterInput) => AuthResult;
  logout: () => void;
  // Offers
  offers: Offer[];
  getOffersForMember: (memberId?: string) => Offer[];
  createOffer: (offer: Omit<Offer, "id" | "createdAt" | "isActive">) => Offer;
  toggleOfferActive: (offerId: string) => void;
  deleteOffer: (offerId: string) => void;
  calculateOfferDiscount: (
    code: string,
    subtotal: number
  ) => { valid: boolean; discount: number; offer?: Offer; error?: string };
  showToast: (title: string, description?: string) => void;
}

const YolkStoreContext = createContext<YolkStoreContextValue | null>(null);

export function YolkStoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [offers, setOffers] = useState<Offer[]>(INITIAL_OFFERS);
  const [sessionMemberId, setSessionMemberId] = useState<string | null>(null);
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
      if (savedOrders) setOrders(JSON.parse(savedOrders));

      const savedMembers = localStorage.getItem(MEMBERS_STORAGE_KEY);
      if (savedMembers) setMembers(JSON.parse(savedMembers));

      const savedOffers = localStorage.getItem(OFFERS_STORAGE_KEY);
      if (savedOffers) setOffers(JSON.parse(savedOffers));

      const savedSession = localStorage.getItem(SESSION_STORAGE_KEY);
      if (savedSession) setSessionMemberId(savedSession);
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {}
  }, [orders, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(MEMBERS_STORAGE_KEY, JSON.stringify(members));
    } catch {}
  }, [members, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(OFFERS_STORAGE_KEY, JSON.stringify(offers));
    } catch {}
  }, [offers, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (sessionMemberId) {
        localStorage.setItem(SESSION_STORAGE_KEY, sessionMemberId);
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {}
  }, [sessionMemberId, hydrated]);

  const currentUser = useMemo(
    () =>
      sessionMemberId
        ? members.find((m) => m.id === sessionMemberId) || null
        : null,
    [members, sessionMemberId]
  );

  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const normalized = email.trim().toLowerCase();
      const found = members.find((m) => m.email.toLowerCase() === normalized);
      if (!found || found.password !== password) {
        return { ok: false, error: "Email atau kata sandi tidak cocok." };
      }
      const now = new Date().toISOString();
      const updatedMember: Member = {
        ...found,
        isLoggedIn: true,
        lastLoginAt: now,
      };
      setMembers((prev) =>
        prev.map((m) => (m.id === found.id ? updatedMember : m))
      );
      setSessionMemberId(found.id);
      showToast(`Selamat datang, ${found.name.split(" ")[0]}!`, "Kamu berhasil masuk.");
      return { ok: true, member: updatedMember };
    },
    [members, showToast]
  );

  const register = useCallback(
    (input: RegisterInput): AuthResult => {
      const normalized = input.email.trim().toLowerCase();
      if (!input.name.trim() || !normalized || input.password.length < 6) {
        return {
          ok: false,
          error: "Lengkapi nama, email valid, dan kata sandi minimal 6 karakter.",
        };
      }
      if (members.some((m) => m.email.toLowerCase() === normalized)) {
        return { ok: false, error: "Email ini sudah terdaftar sebagai member." };
      }
      const now = new Date().toISOString();
      const newMember: Member = {
        id: `mem-${Date.now()}`,
        name: input.name.trim(),
        email: normalized,
        password: input.password,
        whatsapp: input.whatsapp.trim() || "-",
        teamName: input.teamName?.trim() || undefined,
        role: "member",
        tier: input.teamName?.trim() ? "Team" : "Starter",
        joinedAt: now,
        lastLoginAt: now,
        isLoggedIn: true,
      };
      setMembers((prev) => [newMember, ...prev]);
      setSessionMemberId(newMember.id);
      showToast(
        "Registrasi berhasil!",
        "Cek halaman akun untuk penawaran member baru (YOLKWELCOME)."
      );
      return { ok: true, member: newMember };
    },
    [members, showToast]
  );

  const logout = useCallback(() => {
    if (sessionMemberId) {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === sessionMemberId ? { ...m, isLoggedIn: false } : m
        )
      );
    }
    setSessionMemberId(null);
    showToast("Kamu telah keluar", "Sampai jumpa kembali di Yolk.");
  }, [sessionMemberId, showToast]);

  const getOffersForMember = useCallback(
    (memberId?: string) =>
      offers.filter(
        (o) =>
          o.isActive &&
          (o.targetMemberId === "all" || (memberId && o.targetMemberId === memberId))
      ),
    [offers]
  );

  const createOffer = useCallback(
    (input: Omit<Offer, "id" | "createdAt" | "isActive">): Offer => {
      const created: Offer = {
        ...input,
        code: input.code.trim().toUpperCase(),
        id: `off-${Date.now()}`,
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      setOffers((prev) => [created, ...prev]);
      showToast("Penawaran diterbitkan!", `Kode promo ${created.code} aktif.`);
      return created;
    },
    [showToast]
  );

  const toggleOfferActive = useCallback((offerId: string) => {
    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, isActive: !o.isActive } : o))
    );
  }, []);

  const deleteOffer = useCallback((offerId: string) => {
    setOffers((prev) => prev.filter((o) => o.id !== offerId));
  }, []);

  const calculateOfferDiscount = useCallback(
    (code: string, subtotal: number) => {
      const cleaned = code.trim().toUpperCase();
      if (!cleaned) return { valid: false, discount: 0, error: "Masukkan kode promo." };
      const offer = offers.find((o) => o.code.toUpperCase() === cleaned);
      if (!offer) {
        return { valid: false, discount: 0, error: "Kode promo tidak ditemukan." };
      }
      if (!offer.isActive) {
        return { valid: false, discount: 0, error: "Kode promo sudah tidak aktif." };
      }
      if (offer.targetMemberId !== "all") {
        if (!currentUser || currentUser.id !== offer.targetMemberId) {
          return {
            valid: false,
            discount: 0,
            error: "Kode promo ini khusus untuk member tertentu. Silakan login dengan akun penerima.",
          };
        }
      }
      const rawDiscount =
        offer.discountType === "percent"
          ? Math.round((subtotal * offer.discountValue) / 100)
          : offer.discountValue;
      const discount = Math.min(subtotal, Math.max(0, rawDiscount));
      return { valid: true, discount, offer };
    },
    [offers, currentUser]
  );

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
        members,
        currentUser,
        login,
        register,
        logout,
        offers,
        getOffersForMember,
        createOffer,
        toggleOfferActive,
        deleteOffer,
        calculateOfferDiscount,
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
