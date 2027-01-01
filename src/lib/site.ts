export const SITE = {
  name: "FANG",
  fullName: "FANG Sportswear",
  tagline: "Jersey Custom & Ready Stock untuk Tim, Futsal & Esport.",
  description:
    "Pesan jersey ready stock dan custom tim dengan mudah. Pilih model, tentukan spesifikasi, lalu kirim pesanan langsung via WhatsApp.",
  whatsapp: "6282144086058",
  whatsappDisplay: "+62 821-4408-6058",
} as const;

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${SITE.whatsapp}?text=${encoded}`;
}
