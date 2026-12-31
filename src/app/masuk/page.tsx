"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Info, Instagram, Mail, ShieldCheck } from "lucide-react";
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
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [teamName, setTeamName] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState<string | null>(null);

  if (currentUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-3xl font-medium tracking-tight text-ink">
          Kamu sudah masuk
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Aktif sebagai <span className="font-medium text-ink">{currentUser.name}</span> (
          {currentUser.email}).
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={currentUser.role === "admin" ? "/admin" : "/akun"}
            className="rounded-lg bg-[#18181B] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
          >
            {currentUser.role === "admin" ? "Buka Studio Admin" : "Buka Akun & Penawaran"}
          </Link>
          <Link
            href="/koleksi"
            className="rounded-lg border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium text-ink hover:border-zinc-400"
          >
            Lihat Koleksi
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
      setError(res.error || "Email atau kata sandi tidak cocok.");
      return;
    }
    router.push(res.member?.role === "admin" ? "/admin" : "/akun");
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const res = register({ name: fullName, email, password, whatsapp, teamName });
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
    <div className="min-h-[calc(100vh-104px)] bg-[#0A0A0A] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-[1160px] overflow-hidden rounded-[26px] bg-[#FAFAFA] shadow-2xl">
        <div className="grid min-h-[680px] grid-cols-1 lg:grid-cols-2">
          {/* LEFT: Minimalist Airy Form Panel */}
          <div className="flex flex-col justify-between px-7 py-7 sm:px-12 sm:py-9 lg:px-14">
            {/* Top card mini-bar */}
            <div className="flex items-center justify-between">
              <Link
                href="/"
                className="group flex items-center gap-2 text-ink"
                aria-label="Kembali ke beranda Yolk"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-ink transition-transform group-hover:scale-105">
                  <span className="h-3 w-3 rounded-full bg-yolk" />
                </span>
                <span className="font-hero text-lg uppercase tracking-[0.04em] text-ink">
                  Yolk
                </span>
              </Link>

              <div className="flex items-center gap-1.5">
                <Link
                  href="/"
                  title="Beranda"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-zinc-400 hover:text-ink"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
                <a
                  href="mailto:hello@yolk.id"
                  title="Email Studio"
                  className="hidden h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-zinc-400 hover:text-ink sm:flex"
                >
                  <Mail className="h-3.5 w-3.5" />
                </a>
                <Link
                  href="/koleksi"
                  title="Koleksi"
                  className="hidden h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-zinc-400 hover:text-ink sm:flex"
                >
                  <Instagram className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === "login" ? "register" : "login");
                    setError(null);
                  }}
                  className="h-8 rounded-lg border border-zinc-200 bg-white px-3.5 text-xs font-medium text-ink transition-colors hover:border-zinc-900"
                >
                  {mode === "login" ? "Daftar" : "Masuk"}
                </button>
              </div>
            </div>

            {/* Center Form Area */}
            <div className="my-10 max-w-[400px]">
              <p className="text-xs font-medium tracking-wide text-zinc-400">
                {mode === "login" ? "01  /  Masuk Member" : "02  /  Daftar Baru"}
              </p>
              <h1 className="mt-3 font-sans text-4xl font-normal tracking-[-0.03em] text-[#111111] sm:text-[44px] sm:leading-[1.08]">
                {mode === "login" ? "Selamat datang" : "Gabung ke Yolk"}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-500">
                {mode === "login"
                  ? "Masuk untuk melihat penawaran promo eksklusif, status pesanan custom, dan riwayat tim kamu."
                  : "Buat akun member dalam sekejap dan langsung dapatkan voucher YOLKWELCOME diskon 10%."}
              </p>

              {error && (
                <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              {mode === "login" ? (
                <form onSubmit={handleLoginSubmit} className="mt-8 space-y-6">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-medium text-zinc-500"
                    >
                      Email
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="kamu@contoh.com"
                      className="mt-1 w-full border-0 border-b border-zinc-200 bg-transparent px-0 py-2.5 text-sm text-ink placeholder:text-zinc-300 transition-colors focus:border-zinc-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-medium text-zinc-500"
                    >
                      Kata Sandi
                    </label>
                    <input
                      id="login-password"
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="mt-1 w-full border-0 border-b border-zinc-200 bg-transparent px-0 py-2.5 text-sm text-ink placeholder:text-zinc-300 transition-colors focus:border-zinc-900 focus:outline-none"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="rounded-lg bg-[#18181B] px-6 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-zinc-800"
                    >
                      Masuk sekarang
                    </button>
                    <p className="mt-3 flex items-center gap-1.5 text-[11px] text-zinc-400">
                      <Info className="h-3.5 w-3.5 shrink-0" />
                      Belum punya akun?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setMode("register");
                          setError(null);
                        }}
                        className="font-medium text-zinc-700 underline underline-offset-2 hover:text-ink"
                      >
                        Daftar gratis
                      </button>
                    </p>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="mt-8 space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="reg-first"
                        className="block text-xs font-medium text-zinc-500"
                      >
                        Nama depan
                      </label>
                      <input
                        id="reg-first"
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="mis. Faris"
                        className="mt-1 w-full border-0 border-b border-zinc-200 bg-transparent px-0 py-2 text-sm text-ink placeholder:text-zinc-300 focus:border-zinc-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reg-last"
                        className="block text-xs font-medium text-zinc-500"
                      >
                        Nama belakang
                      </label>
                      <input
                        id="reg-last"
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="mis. Pratama"
                        className="mt-1 w-full border-0 border-b border-zinc-200 bg-transparent px-0 py-2 text-sm text-ink placeholder:text-zinc-300 focus:border-zinc-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="reg-wa"
                        className="block text-xs font-medium text-zinc-500"
                      >
                        WhatsApp
                      </label>
                      <input
                        id="reg-wa"
                        type="tel"
                        required
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="0812xxxxxxxx"
                        className="mt-1 w-full border-0 border-b border-zinc-200 bg-transparent px-0 py-2 text-sm text-ink placeholder:text-zinc-300 focus:border-zinc-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reg-team"
                        className="block text-xs font-medium text-zinc-500"
                      >
                        Nama tim (opsional)
                      </label>
                      <input
                        id="reg-team"
                        type="text"
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        placeholder="mis. Garuda FC"
                        className="mt-1 w-full border-0 border-b border-zinc-200 bg-transparent px-0 py-2 text-sm text-ink placeholder:text-zinc-300 focus:border-zinc-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-email"
                      className="block text-xs font-medium text-zinc-500"
                    >
                      Email
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="kamu@contoh.com"
                      className="mt-1 w-full border-0 border-b border-zinc-200 bg-transparent px-0 py-2 text-sm text-ink placeholder:text-zinc-300 focus:border-zinc-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-password"
                      className="block text-xs font-medium text-zinc-500"
                    >
                      Kata sandi (min. 6 karakter)
                    </label>
                    <input
                      id="reg-password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Buat kata sandi"
                      className="mt-1 w-full border-0 border-b border-zinc-200 bg-transparent px-0 py-2 text-sm text-ink placeholder:text-zinc-300 focus:border-zinc-900 focus:outline-none"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="rounded-lg bg-[#18181B] px-6 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-zinc-800"
                    >
                      Buat akun member
                    </button>
                    <p className="mt-3 flex items-center gap-1.5 text-[11px] text-zinc-400">
                      <Info className="h-3.5 w-3.5 shrink-0" />
                      Sudah terdaftar?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setMode("login");
                          setError(null);
                        }}
                        className="font-medium text-zinc-700 underline underline-offset-2 hover:text-ink"
                      >
                        Masuk di sini
                      </button>
                    </p>
                  </div>
                </form>
              )}
            </div>

            {/* Bottom discreet demo shortcuts & MVP notice */}
            <div className="border-t border-zinc-200/80 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
                <div className="flex flex-wrap items-center gap-2">
                  <span>Akses demo:</span>
                  <button
                    type="button"
                    onClick={() => quickDemoLogin("bima.kencana@gmail.com", "yolk123")}
                    className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 font-medium text-zinc-700 transition-colors hover:border-zinc-900"
                  >
                    Bima (Member)
                  </button>
                  <button
                    type="button"
                    onClick={() => quickDemoLogin("admin@yolk.id", "admin123")}
                    className="rounded-md border border-zinc-200 bg-yolk-soft px-2.5 py-1 font-medium text-zinc-900 transition-colors hover:border-zinc-900"
                  >
                    Admin Studio
                  </button>
                </div>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" /> Demo localStorage
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: Rounded Halftone Pixel Artwork Panel */}
          <div className="hidden p-3 lg:block">
            <div className="relative h-full w-full overflow-hidden rounded-[18px] bg-[#2EA7E0]">
              <img
                src={assetPath("/images/login-art.jpg")}
                alt="Ilustrasi Member Club Yolk"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
