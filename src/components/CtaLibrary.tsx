import React, { useState } from "react";
import { Link, Copy, Check, Megaphone, Anchor, Compass, Heart, Radio } from "lucide-react";

interface CtaLibraryProps {
  businessName: string;
  whatsappNumber: string;
}

export default function CtaLibrary({ businessName, whatsappNumber }: CtaLibraryProps) {
  const [activeCategory, setActiveCategory] = useState<"elegant" | "fomo" | "foll" | "wa" | "moslem">("elegant");
  const [customWaText, setCustomWaText] = useState("Halo Kak, saya mau pesan undangan digital premium");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const formatWaUrl = () => {
    const wa = whatsappNumber || "6281234567890";
    const text = encodeURIComponent(customWaText);
    return `https://wa.me/${wa}?text=${text}`;
  };

  const handleCopy = (text: string, index: number) => {
    // Inject brand details
    const waLink = formatWaUrl();
    const finalCta = text
      .replaceAll("[BUSINESS_NAME]", businessName || "Undangan Kita")
      .replaceAll("[WA_LINK]", waLink)
      .replaceAll("[PHONE]", whatsappNumber || "WA di bio");

    navigator.clipboard.writeText(finalCta);
    setCopiedIndex(index);
    setTimeout(() => {
      setCopiedIndex(null);
    }, 2000);
  };

  const ctaTemplates = {
    elegant: [
      {
        title: "Eksklusif & Anggun",
        text: "Sambut hari bahagia dengan kemewahan abadi. Sentuh tautan [WA_LINK] sekarang untuk konsultasi desain undangan digital eksklusif bersama [BUSINESS_NAME]."
      },
      {
        title: "Premium Website",
        text: "Berikan sentuhan terbaik di hari istimewa Anda. Katalog tema premium terlengkap siap diakses di [WA_LINK]. [BUSINESS_NAME] - Modern Wedding Solution."
      },
      {
        title: "Kabar Bahagia",
        text: "Bagikan kebahagiaan Anda secara elegan dengan sebaran tak terbatas demi kenyamanan tamu tercinta. Konsultasikan tema favoritmu di [WA_LINK]."
      }
    ],
    fomo: [
      {
        title: "Kuota Slot Terbatas",
        text: "🚨 PENGUMUMAN: SISA 3 SLOT DISKON BULAN INI! 🚨 Amankan potongan harga produk undangan digital terbaikmu sekarang juga sebelum harga normal kembali. Klik [WA_LINK]."
      },
      {
        title: "Flash Sale Promo",
        text: "Waktu terbatas! Dapatkan bonus 3 video undangan animasi estetik gratis khusus untuk kesepakatan hari ini. Jangan kehabisan, langsung chat kami di [WA_LINK]!"
      },
      {
        title: "Amankan Tanggal Menikah",
        text: "Slot pengerjaan kilat minggu ini hampir penuh! Klik [WA_LINK] untuk reservasi antrean pembuatan undangan digital instan."
      }
    ],
    foll: [
      {
        title: "Ketik Kata Kunci",
        text: "Ketik kata 'MAUUNDANGAN' di kolom komentar dan kami akan mengirimkan link diskon eksklusif 60% langsung ke DM Instagram Anda sekarang juga! 👇"
      },
      {
        title: "Save & Share Booster",
        text: "Klik tombol SAVE postingan ini untuk persiapan pernikahan impianmu, dan bagikan ke teman kamu yang mau nikah tahun ini! Informasi lengkap hubungi nomor: [PHONE]."
      }
    ],
    wa: [
      {
        title: "Hubungi Cs Sekejap",
        text: "Tinggal klik link bio [WA_LINK] untuk langsung terhubung dengan Admin ramah kami. Proses super kilat, 1 hari langsung jadi!"
      },
      {
        title: "Klik Chat Instan",
        text: "Ingin lihat demo tema undangan lainnya? Klik ketuk tautan WA berikut untuk dikirimkan katalog oleh Admin: [WA_LINK]"
      }
    ],
    moslem: [
      {
        title: "Keberkahan walimah",
        text: "Menuju ibadah terpanjang dengan menyebarkan undangan syar'i berlimpah doa restu. Buat undangan Islami Anda di [BUSINESS_NAME], hubungi: [WA_LINK]"
      },
      {
        title: "Sunnah Sunatullah",
        text: "Bismillah, mudahkan langkah menuju ikatan pernikahan suci yang diridhoi. Detail pembuatan undangan website halal & anggun hubungi Admin: [WA_LINK]"
      }
    ]
  };

  const getActiveList = () => {
    return ctaTemplates[activeCategory];
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-xl">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-amber-500" />
          Pustaka Call to Action (CTA)
        </h2>
        <p className="text-xs text-zinc-400 mt-1">
          Gunakan kalimat ajakan bertindak (CTA) berkonversi tinggi yang dioptimalkan untuk memicu tindakan pengunjung atau calon klien.
        </p>
      </div>

      {/* WA Message Customizer for Link Creator */}
      <div className="bg-zinc-900 border border-zinc-850 rounded-xl p-4 mb-6">
        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
          <Link className="w-3.5 h-3.5 text-amber-400" />
          Sesuaikan Isi Teks Chat WhatsApp Anda
        </label>
        <input
          type="text"
          value={customWaText}
          onChange={(e) => setCustomWaText(e.target.value)}
          className="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-350 focus:border-amber-500 focus:outline-none"
          placeholder="Isi pesan chat awal saat calon klien klik link"
        />
        <span className="text-[10px] text-zinc-550 mt-1 block">
          Link akhir anda akan otomatis dienkripsi menjadi: <span className="font-mono text-amber-500/80">https://wa.me/{whatsappNumber || "NOMOR_WA"}?text=...</span>
        </span>
      </div>

      {/* Category Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-3 mb-6 border-b border-zinc-900 scrollbar-none">
        <button
          onClick={() => setActiveCategory("elegant")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-all ${
            activeCategory === "elegant"
              ? "bg-amber-500 text-zinc-950 font-bold"
              : "text-zinc-400 bg-zinc-900 hover:bg-zinc-850"
          }`}
        >
          💎 VIP Elegan
        </button>
        <button
          onClick={() => setActiveCategory("fomo")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-all ${
            activeCategory === "fomo"
              ? "bg-amber-500 text-zinc-950 font-bold"
              : "text-zinc-400 bg-zinc-900 hover:bg-zinc-850"
          }`}
        >
          🚨 FOMO / Mendesak
        </button>
        <button
          onClick={() => setActiveCategory("foll")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-all ${
            activeCategory === "foll"
              ? "bg-amber-500 text-zinc-950 font-bold"
              : "text-zinc-400 bg-zinc-900 hover:bg-zinc-850"
          }`}
        >
          💬 Ketik Komen / DM
        </button>
        <button
          onClick={() => setActiveCategory("wa")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-all ${
            activeCategory === "wa"
              ? "bg-amber-500 text-zinc-950 font-bold"
              : "text-zinc-400 bg-zinc-900 hover:bg-zinc-850"
          }`}
        >
          🟢 Klik Link WA
        </button>
        <button
          onClick={() => setActiveCategory("moslem")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-all ${
            activeCategory === "moslem"
              ? "bg-amber-500 text-zinc-950 font-bold"
              : "text-zinc-400 bg-zinc-900 hover:bg-zinc-850"
          }`}
        >
          🕌 Barakah Islami
        </button>
      </div>

      {/* Templates Display Container */}
      <div className="space-y-4">
        {getActiveList().map((item, idx) => {
          // Live preview transformation
          const previewText = item.text
            .replaceAll("[BUSINESS_NAME]", businessName || "Undangan Kita")
            .replaceAll("[WA_LINK]", `https://wa.me/${whatsappNumber || "628..."}?text=...`)
            .replaceAll("[PHONE]", whatsappNumber || "Hubungi WA");

          return (
            <div 
              key={idx} 
              className="p-5 bg-zinc-900/40 border border-zinc-850 rounded-xl hover:border-zinc-800 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
            >
              <div className="flex-1">
                <h4 className="text-xs font-bold text-amber-500 mb-1">{item.title}</h4>
                <p className="text-zinc-300 text-xs leading-relaxed font-sans">{previewText}</p>
              </div>

              <button
                onClick={() => handleCopy(item.text, idx)}
                className="shrink-0 flex items-center gap-1.5 bg-zinc-905 border border-zinc-800 hover:border-zinc-700 hover:text-white text-zinc-400 text-xs px-3.5 py-2 rounded-lg cursor-pointer transition-all"
              >
                {copiedIndex === idx ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-green-400" />
                    <span className="text-green-400 font-semibold font-sans">Kopi</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
