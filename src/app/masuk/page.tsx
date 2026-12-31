"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Gift, Lock, ShieldCheck } from "lucide-react";
import { useYolkStore } from "@/components/YolkStoreProvider";
import { assetPath } from "@/lib/format";

export default function MasukPage() {
  const router = useRouter();
  const { currentUser, login, register } = useYolkStore();
  const [mode, setMode] = useState<"login" | "register">("login");

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [teamName, setTeamName] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState<string | null>(null);

  if (currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-hero text-4xl uppercase text-ink">
          Kamu Sudah Masuk
        </h1>
        <p className="mt-2 text-sm text-slate">
          Login sebagai <span className="font-semibold text-ink">{currentUser.name}</span> (
          {currentUser.email}).
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={currentUser.role === "admin" ? "/admin" : "/akun"}
            className="rounded-editorial bg-ink px-6 py-3 text-xs font-bold uppercase tracking-widest text-white hover:bg-yolk hover:text-ink"
          >
            {currentUser.role === "admin" ? "Buka Studio Admin" : "Lihat Penawaran & Akun"}
          </Link>
          <Link
            href="/koleksi"
            className="rounded-editorial border border-ink px-6 py-3 text-xs font-bold uppercase tracking-widest text-ink hover:bg-ink hover:text-white"
          >
            Belanja Koleksi
          </Link>
        </div>
      </div>
    );
  }

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(loginEmail, loginPassword);
    if (!res.ok) {
      setError(res.error || "Gagal masuk.");
      return;
    }
    router.push(res.member?.role === "admin" ? "/admin" : "/akun");
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = register({ name, email, password, whatsapp, teamName });
    if (!res.ok) {
      setError(res.error || "Gagal mendaftar.");
      return;
    }
    router.push("/akun");
  };

  const quickDemoLogin = (demoEmail: string, demoPass: string) => {
    setError(null);
    const res = login(demoEmail, demoPass);
    if (res.ok) {
      router.push(res.member?.role === "admin" ? "/admin" : "/akun");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid grid-cols-1 overflow-hidden border border-ink bg-surface lg:grid-cols-12">
        {/* Left Editorial Panel */}
        <div className="relative flex flex-col justify-between bg-ink p-8 text-white sm:p-10 lg:col-span-5">
          <img
            src={assetPath("/images/lookbook-team.jpg")}
            alt="Yolk Member Club"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/60" />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-yolk">
              <Gift className="h-3.5 w-3.5" /> Yolk Member Club
            </span>
            <h1 className="mt-5 font-hero text-5xl font-normal uppercase leading-[0.95] tracking-[0.01em] text-white">
              Masuk & Nikmati Penawaran Eksklusif.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-200">
              Daftar sebagai member Yolk untuk menerima kode promo personal langsung dari studio
              admin, pantau semua pesanan custom, dan checkout lebih cepat.
            </p>
          </div>

          <ul className="relative mt-8 space-y-2.5 text-xs text-zinc-200">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-yolk" />
              Voucher member baru <strong className="text-white">YOLKWELCOME (10%)</strong>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-yolk" />
              Penawaran khusus tim dikirim langsung ke dashboard akun
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-yolk" />
              Data kontak & roster terhubung otomatis ke pesanan
            </li>
          </ul>
        </div>

        {/* Right Auth Forms */}
        <div className="p-8 sm:p-10 lg:col-span-7">
          {/* Tabs */}
          <div className="grid grid-cols-2 border border-mist bg-canvas p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`rounded-editorial py-2.5 text-xs font-bold uppercase tracking-widest transition-colors ${
                mode === "login" ? "bg-ink text-white" : "text-slate hover:text-ink"
              }`}
            >
              Masuk Member
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`rounded-editorial py-2.5 text-xs font-bold uppercase tracking-widest transition-colors ${
                mode === "register" ? "bg-ink text-white" : "text-slate hover:text-ink"
              }`}
            >
              Daftar Baru
            </button>
          </div>

          {error && (
            <div className="mt-5 rounded-editorial border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-ink">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3.5 py-3 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-ink">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3.5 py-3 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-editorial bg-ink py-3.5 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-yolk hover:text-ink"
              >
                <Lock className="h-3.5 w-3.5" /> Masuk ke Akun
              </button>

              {/* Quick demo buttons */}
              <div className="border-t border-mist pt-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate">
                  Coba Cepat (Akun Demo)
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => quickDemoLogin("bima.kencana@gmail.com", "yolk123")}
                    className="flex items-center justify-between rounded-editorial border border-mist bg-canvas px-3.5 py-2.5 text-left text-xs hover:border-ink"
                  >
                    <span>
                      <strong className="block text-ink">Bima (Member Tim)</strong>
                      <span className="text-[11px] text-slate">bima.kencana@gmail.com</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-ink" />
                  </button>
                  <button
                    type="button"
                    onClick={() => quickDemoLogin("admin@yolk.id", "admin123")}
                    className="flex items-center justify-between rounded-editorial border border-mist bg-yolk-soft px-3.5 py-2.5 text-left text-xs hover:border-ink"
                  >
                    <span>
                      <strong className="block text-ink">Admin Studio</strong>
                      <span className="text-[11px] text-slate">admin@yolk.id</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-ink" />
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-ink">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Faris Pratama"
                    className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-ink">
                    No. WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-ink">
                  Nama Tim / Komunitas (Opsional)
                </label>
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Contoh: Garuda Futsal FC"
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-ink">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-ink">
                  Kata Sandi * (min. 6 karakter)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-editorial bg-yolk py-3.5 text-xs font-bold uppercase tracking-widest text-ink transition-colors hover:bg-yolk-bright"
              >
                Daftar & Aktifkan Penawaran <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          <p className="mt-6 flex items-start gap-2 text-[11px] leading-relaxed text-slate">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink" />
            <span>
              Mode MVP GitHub Pages: akun & sesi disimpan lokal di browser (
              <code>localStorage</code>) untuk demo alur member & penawaran admin. Siap
              disambungkan ke Supabase Auth saat rilis produksi.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
