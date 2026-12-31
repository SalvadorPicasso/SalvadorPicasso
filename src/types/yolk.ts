export type SportCategory =
  | "Futsal"
  | "Sepak Bola"
  | "Basket"
  | "Esport"
  | "Training";

export type JerseySize = "S" | "M" | "L" | "XL" | "XXL" | "3XL";

export type FabricType =
  | "Dry-Fit Milano"
  | "Brazil Honeycomb"
  | "Aero Waffle"
  | "AirMesh Pro";

export type CollarType = "O-Neck" | "V-Neck" | "Shanghai" | "Polo" | "Henley";

export type OrderType = "ready_stock" | "custom";

export type OrderStatus =
  | "Menunggu Eksekusi Desain"
  | "Review Desain"
  | "Revisi"
  | "Disetujui"
  | "Menunggu Pembayaran"
  | "Produksi"
  | "Pengiriman"
  | "Selesai";

export type PaymentScheme = "full" | "dp50";

export type PaymentMethod =
  | "qris"
  | "va_bca"
  | "va_mandiri"
  | "va_bni"
  | "va_bri"
  | "bank_transfer";

export type PaymentStatus = "unpaid" | "dp_paid" | "paid";

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: SportCategory;
  price: number;
  compareAtPrice?: number;
  badge?: string;
  isFeatured?: boolean;
  isReadyStock: boolean;
  leadTime: string;
  fabric: FabricType;
  collar: CollarType;
  gsm: string;
  printing: string;
  description: string;
  images: {
    front: string;
    back: string;
    detail: string;
  };
  colors: string[];
  sizes: JerseySize[];
}

export interface FabricInfo {
  id: FabricType;
  name: FabricType;
  tagline: string;
  gsm: string;
  breathability: string;
  finish: string;
  bestFor: string;
  description: string;
  image: string;
  surcharge: number;
}

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  category: SportCategory;
  size: JerseySize;
  quantity: number;
  unitPrice: number;
  image: string;
  fabric: FabricType;
}

export interface RosterRow {
  id: string;
  playerName: string;
  number: string;
  size: JerseySize;
}

export interface UploadedFile {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
}

export interface RevisionNote {
  id: string;
  round: number;
  comment: string;
  createdAt: string;
  author: "buyer" | "admin";
  isPaidExtra: boolean;
}

export interface CourierOption {
  id: string;
  name: string;
  service: string;
  etd: string;
  price: number;
}

export interface OrderPayment {
  scheme: PaymentScheme;
  method?: PaymentMethod;
  status: PaymentStatus;
  totalAmount: number;
  dpAmount: number;
  paidAmount: number;
  remainingAmount: number;
  vaNumber?: string;
  referenceId?: string;
  paidAt?: string;
  dpPaidAt?: string;
}

export interface CustomSpec {
  sport: SportCategory;
  collar: CollarType;
  fabric: FabricType;
  primaryColor: string;
  primaryColorName: string;
  secondaryColor: string;
  quantity: number;
  isTeamOrder: boolean;
  notes: string;
  baseProductName?: string;
  referenceFiles: UploadedFile[];
  roster: RosterRow[];
  mockupFrontUrl?: string;
  mockupBackUrl?: string;
  mockupUpdatedAt?: string;
  revisionCount: number;
  maxFreeRevisions: number;
  revisionNotes: RevisionNote[];
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  type: OrderType;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  customer: {
    name: string;
    email: string;
    whatsapp: string;
    city: string;
    address: string;
  };
  courier: CourierOption;
  items: CartItem[];
  customSpec?: CustomSpec;
  subtotal: number;
  discount: number;
  promoCode?: string;
  promoDiscount?: number;
  shippingFee: number;
  revisionFee: number;
  total: number;
  payment: OrderPayment;
  trackingNumber?: string;
  timeline: OrderTimelineEvent[];
}

export type MemberRole = "member" | "admin";
export type MemberTier = "Starter" | "Team" | "Pro";

export interface Member {
  id: string;
  name: string;
  email: string;
  password: string;
  whatsapp: string;
  teamName?: string;
  role: MemberRole;
  tier: MemberTier;
  joinedAt: string;
  lastLoginAt: string;
  isLoggedIn: boolean;
}

export interface Offer {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  targetMemberId: string; // "all" or specific Member.id
  isActive: boolean;
  createdAt: string;
}
