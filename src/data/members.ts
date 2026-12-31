import { Member, Offer } from "@/types/yolk";

// Demo client-side seed data (MVP static hosting).
// For production, replace with Supabase Auth / NextAuth + PostgreSQL.
export const INITIAL_MEMBERS: Member[] = [
  {
    id: "mem-admin",
    name: "Admin Studio Yolk",
    email: "admin@yolk.id",
    password: "admin123",
    whatsapp: "081100009999",
    teamName: "Yolk Internal",
    role: "admin",
    tier: "Pro",
    joinedAt: "2026-10-01T08:00:00.000Z",
    lastLoginAt: "2026-12-31T09:00:00.000Z",
    isLoggedIn: false,
  },
  {
    id: "mem-001",
    name: "Bima Prasetyo",
    email: "bima.kencana@gmail.com",
    password: "yolk123",
    whatsapp: "081234567890",
    teamName: "Kencana Futsal",
    role: "member",
    tier: "Team",
    joinedAt: "2026-11-12T10:20:00.000Z",
    lastLoginAt: "2026-12-31T10:45:00.000Z",
    isLoggedIn: true,
  },
  {
    id: "mem-002",
    name: "Nadia Kusuma",
    email: "nadia@garudafc.id",
    password: "yolk123",
    whatsapp: "081398765432",
    teamName: "Garuda FC",
    role: "member",
    tier: "Pro",
    joinedAt: "2026-10-18T14:05:00.000Z",
    lastLoginAt: "2026-12-31T11:10:00.000Z",
    isLoggedIn: true,
  },
  {
    id: "mem-003",
    name: "Damar Wijaya",
    email: "damar.w@outlook.com",
    password: "yolk123",
    whatsapp: "085712349988",
    role: "member",
    tier: "Starter",
    joinedAt: "2026-12-02T16:30:00.000Z",
    lastLoginAt: "2026-12-28T16:40:00.000Z",
    isLoggedIn: false,
  },
];

export const INITIAL_OFFERS: Offer[] = [
  {
    id: "off-001",
    code: "YOLKWELCOME",
    title: "Diskon Member Baru 10%",
    description:
      "Berlaku untuk pesanan ready stock maupun custom jersey pertama kamu di Yolk.",
    discountType: "percent",
    discountValue: 10,
    targetMemberId: "all",
    isActive: true,
    createdAt: "2026-12-01T09:00:00.000Z",
  },
  {
    id: "off-002",
    code: "TIMKENCANA50",
    title: "Apresiasi Tim Kencana — Potongan Rp50.000",
    description:
      "Penawaran khusus dari studio Yolk untuk kelanjutan produksi jersey tim Kencana Futsal.",
    discountType: "fixed",
    discountValue: 50000,
    targetMemberId: "mem-001",
    isActive: true,
    createdAt: "2026-12-30T11:00:00.000Z",
  },
];
