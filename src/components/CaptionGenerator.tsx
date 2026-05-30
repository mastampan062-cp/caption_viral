import React, { useState } from "react";
import { GeneratedCaption, CustomBranding } from "../types";
import { db, hasFirebase } from "../firebase";
import { doc, setDoc } from "firebase/firestore";
import { 
  Wand2, Copy, Check, MessageCircle, Heart, Star, 
  Send, RefreshCw, Bookmark, Calendar, Globe, Award, Clipboard
} from "lucide-react";

interface CaptionGeneratorProps {
  userId: string | null;
  branding: CustomBranding;
  onCaptionSaved: (caption: GeneratedCaption) => void;
}

export default function CaptionGenerator({ userId, branding, onCaptionSaved }: CaptionGeneratorProps) {
  const [eventType, setEventType] = useState("Pernikahan");
  const [tone, setTone] = useState("Elegant");
  const [platform, setPlatform] = useState("Instagram");
  const [customNote, setCustomNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState("");
  
  // States of generated results
  const [result, setResult] = useState<{
    headline: string;
    captionText: string;
    hashtags: string[];
    ctaText: string;
    variations: { type: string; text: string }[];
    thumbnailTitle?: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<"main" | "soft" | "hard" | "story" | "wa">("main");
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const eventTypes = [
    "Pernikahan", "Pernikahan Adat", "Khitanan", "Ulang Tahun", "Aqiqah", "Syukuran", "Seminar & Bisnis", "Wisuda", "Launching Produk"
  ];

  const tones = [
    { value: "Elegant", label: "💎 Elegant", desc: "Mewah & Estetis" },
    { value: "Romantic", label: "💖 Romantic", desc: "Penuh Cinta & Haru" },
    { value: "Islamic", label: "🕌 Islamic", desc: "Syar'i & Penuh Doa" },
    { value: "Formal", label: "👔 Formal", desc: "Sopan & Profesional" },
    { value: "Funny", label: "🤪 Funny", desc: "Kocak & Menghibur" },
    { value: "Viral", label: "🔥 Viral", desc: "Kekinian & Menarik" }
  ];

  const platforms = [
    { value: "Instagram", label: "Instagram Reels & Feed" },
    { value: "TikTok", label: "TikTok Video Caption" },
    { value: "Facebook", label: "Facebook Post" },
    { value: "WhatsApp", label: "WhatsApp Broadcast" }
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSavedSuccess(false);
    setResult(null);
    setActiveTab("main");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          eventType,
          tone,
          platform,
          businessName: branding.businessName,
          whatsappNumber: branding.whatsappNumber,
          promoText: branding.promoText,
          promoLink: branding.promoLink,
          customNote
        }),
      });

      if (!response.ok) {
        throw new Error("Gagal mengambil response dari server AI.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Terjadi kesalahan koneksi saat memanggil AI model generator.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => {
      setCopiedText(null);
    }, 2000);
  };

  const getActiveTextToShareAndCopy = (): string => {
    if (!result) return "";
    switch (activeTab) {
      case "main":
        return `*${result.headline}*\n\n${result.captionText}\n\n${result.ctaText}\n\n${result.hashtags.join(" ")}`;
      case "soft":
        return result.variations.find(v => v.type === "Soft Selling")?.text || "";
      case "hard":
        return result.variations.find(v => v.type === "Hard Selling")?.text || "";
      case "story":
        return result.variations.find(v => v.type === "Story Hook")?.text || "";
      case "wa":
        return result.variations.find(v => v.type === "WhatsApp Broadcast")?.text || "";
      default:
        return "";
    }
  };

  const shareToWhatsApp = () => {
    const text = getActiveTextToShareAndCopy();
    if (!text) return;
    const encodedText = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?text=${encodedText}`, "_blank");
  };

  const handleSaveToHistory = async () => {
    if (!result || saveLoading || savedSuccess) return;
    setSaveLoading(true);

    const captionId = "caption_" + Math.random().toString(36).substring(2, 11);
    const text = getActiveTextToShareAndCopy();

    const newCaption: GeneratedCaption = {
      id: captionId,
      userId: userId || "local_user",
      eventType,
      tone,
      platform,
      captionText: result.captionText,
      headline: result.headline,
      ctaText: result.ctaText,
      hashtags: result.hashtags,
      variation: activeTab === "main" ? "Utama" : activeTab.toUpperCase(),
      createdAt: new Date().toISOString()
    };

    if (hasFirebase && userId) {
      try {
        await setDoc(doc(db, "captions", captionId), {
          ...newCaption,
          createdAt: new Date().toISOString()
        });
        onCaptionSaved(newCaption);
        setSavedSuccess(true);
      } catch (err) {
        console.error("Gagal simpan caption ke Firestore:", err);
      } finally {
        setSaveLoading(false);
      }
    } else {
      // Offline fallback
      const currentHistoryRaw = localStorage.getItem(`captions_${userId || "local"}`);
      const currentHistory: GeneratedCaption[] = currentHistoryRaw ? JSON.parse(currentHistoryRaw) : [];
      currentHistory.unshift(newCaption);
      localStorage.setItem(`captions_${userId || "local"}`, JSON.stringify(currentHistory));
      onCaptionSaved(newCaption);
      setSavedSuccess(true);
      setSaveLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Configuration Form Panel */}
      <div className="lg:col-span-5 bg-zinc-950 border border-zinc-800 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 left-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl -z-10"></div>
        <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2 mb-2">
          <Wand2 className="w-5 h-5 text-amber-500 animate-pulse" />
          AI Creator Caption
        </h2>
        <p className="text-xs text-zinc-400 mb-6">
          Isi preferensi undangan digital Anda, lalu biarkan asisten AI meramu copy promosi dengan konversi tinggi.
        </p>

        <form onSubmit={handleGenerate} className="space-y-5">
          {/* Platform selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Platform Target</label>
            <div className="grid grid-cols-2 gap-2">
              {platforms.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPlatform(p.value)}
                  className={`px-3 py-2 text-xs rounded-xl border text-center transition-all cursor-pointer ${
                    platform === p.value
                      ? "bg-amber-500/10 border-amber-500/55 text-amber-400 font-semibold"
                      : "bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-400"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Event Type selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Jenis Acara Undangan</label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/30 text-zinc-300 text-sm transition-all cursor-pointer"
            >
              {eventTypes.map((evt) => (
                <option key={evt} value={evt}>
                  Undangan {evt}
                </option>
              ))}
            </select>
          </div>

          {/* Tone Selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Gaya Bahasa (Tone)</label>
            <div className="grid grid-cols-2 gap-3">
              {tones.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTone(t.value)}
                  className={`p-3 text-left rounded-xl border transition-all cursor-pointer flex flex-col gap-0.5 ${
                    tone === t.value
                      ? "bg-amber-500/10 border-amber-500/50 text-amber-400 font-semibold shadow-lg shadow-amber-500/5"
                      : "bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-400"
                  }`}
                >
                  <span className="text-xs">{t.label}</span>
                  <span className="text-[10px] text-zinc-500 font-normal">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Note or Specific Prompts */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-widest flex items-center justify-between">
              <span>Detail Tambahan / Khusus</span>
              <span className="text-[9px] text-zinc-500 uppercase tracking-normal">Opsional</span>
            </label>
            <textarea
              id="custom_note_area"
              rows={3}
              placeholder="Contoh: Sebutkan diskon tambahan booking weekend ini, nama pengantin Rian & Sherly, link pendaftaran, dll..."
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              className="w-full p-4 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/30 text-zinc-200 text-sm resize-none transition-all placeholder:text-zinc-600"
            />
          </div>

          <button
            id="generate_btn"
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-bold py-3.5 rounded-xl shadow-lg shadow-amber-500/10 cursor-pointer text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-4"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>AI Sedang Merangkai Kata...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                <span>Hasilkan Caption Viral ✨</span>
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="p-4 bg-red-950/20 border border-red-500/20 text-red-400 text-xs rounded-xl mt-4">
            {error}
          </div>
        )}
      </div>

      {/* Output Results Panel */}
      <div className="lg:col-span-7 bg-zinc-950 border border-zinc-800 rounded-2xl p-6 sm:p-8 min-h-[450px] flex flex-col relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl -z-10"></div>
        
        {!result && !loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 my-auto">
            <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4 text-amber-500/70">
              <Star className="w-6 h-6" />
            </div>
            <h3 className="text-zinc-300 font-bold text-lg mb-1">Siap Merangkai Kata</h3>
            <p className="text-zinc-500 text-xs max-w-sm">
              Tentukan target platform, jenis acara undangan, serta nada bicara yang diinginkan. Hasil caption viral akan muncul di sini.
            </p>
          </div>
        )}

        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 my-auto">
            <div className="relative w-16 h-16 mb-6">
              <div className="absolute inset-0 border-4 border-amber-500/10 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-amber-500 border-t-transparent animate-spin rounded-full"></div>
            </div>
            <h3 className="text-zinc-200 font-bold mb-1">Menyusun Struktur Copywriting...</h3>
            <p className="text-zinc-500 text-xs max-w-sm animate-pulse">
              AI sedang menganalisis target market platform {platform} dengan rasa bahasa {tone}. Mohon tunggu sebentar.
            </p>
          </div>
        )}

        {result && !loading && (
          <div className="flex-1 flex flex-col">
            {/* Header Tabs */}
            <div className="flex overflow-x-auto gap-2 border-b border-zinc-900 pb-3 mb-6 scrollbar-none">
              <button
                onClick={() => setActiveTab("main")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-all ${
                  activeTab === "main"
                    ? "bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/10"
                    : "text-zinc-400 bg-zinc-900 hover:bg-zinc-850"
                }`}
              >
                🔥 Caption Utama
              </button>
              <button
                onClick={() => setActiveTab("soft")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-all ${
                  activeTab === "soft"
                    ? "bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/10"
                    : "text-zinc-400 bg-zinc-900 hover:bg-zinc-850"
                }`}
              >
                🌸 Soft Selling
              </button>
              <button
                onClick={() => setActiveTab("hard")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-all ${
                  activeTab === "hard"
                    ? "bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/10"
                    : "text-zinc-400 bg-zinc-900 hover:bg-zinc-850"
                }`}
              >
                ⚡ Hard Selling
              </button>
              <button
                onClick={() => setActiveTab("story")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-all ${
                  activeTab === "story"
                    ? "bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/10"
                    : "text-zinc-400 bg-zinc-900 hover:bg-zinc-850"
                }`}
              >
                📖 Story Hook
              </button>
              <button
                onClick={() => setActiveTab("wa")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-all ${
                  activeTab === "wa"
                    ? "bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/10"
                    : "text-zinc-400 bg-zinc-900 hover:bg-zinc-850"
                }`}
              >
                📢 WA Broadcast
              </button>
            </div>

            {/* Display Active Content */}
            <div className="flex-1 bg-zinc-900 border border-zinc-850 rounded-xl p-5 sm:p-6 mb-6 font-sans text-sm text-zinc-200 select-all leading-relaxed whitespace-pre-wrap max-h-[380px] overflow-y-auto">
              {activeTab === "main" ? (
                <div>
                  {result.thumbnailTitle && (
                    <div className="mb-5 p-3.5 bg-gradient-to-r from-amber-500/10 to-amber-600/5 border border-amber-500/20 rounded-xl flex items-start gap-3 relative group">
                      <div className="flex-1">
                        <div className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                          <span>🎬 Judul Thumbnail / Hook Video (TikTok/Reels)</span>
                        </div>
                        <div className="text-zinc-100 font-extrabold text-sm tracking-wide">
                          "{result.thumbnailTitle}"
                        </div>
                      </div>
                      <button
                        onClick={() => copyToClipboard(result.thumbnailTitle || "", "thumbnail")}
                        className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-lg transition-all text-xs flex items-center gap-1 cursor-pointer shrink-0"
                        title="Salin judul thumbnail"
                      >
                        {copiedText === "thumbnail" ? (
                          <Check className="w-3.5 h-3.5 text-green-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span className="text-[10px]">{copiedText === "thumbnail" ? "Disalin!" : "Salin"}</span>
                      </button>
                    </div>
                  )}
                  <div className="text-amber-400 font-bold text-base mb-4 border-l-2 border-amber-500 pl-3">
                    {result.headline}
                  </div>
                  <p className="text-zinc-300 font-normal">{result.captionText}</p>
                  
                  {result.ctaText && (
                    <div className="mt-4 pt-3 border-t border-zinc-800/40 text-amber-500/90 font-medium text-xs flex flex-col gap-1">
                      <span className="text-[10px] uppercase text-zinc-500 tracking-wider">CTA Tersemat</span>
                      <span>{result.ctaText}</span>
                    </div>
                  )}

                  <div className="mt-4 text-xs text-zinc-400 flex flex-wrap gap-1.5">
                    {result.hashtags.map((tag, i) => (
                      <span key={i} className="text-amber-500/80 font-mono">
                        {tag.startsWith("#") ? tag : `#${tag}`}
                      </span>
                    ))}
                  </div>
                </div>
              ) : activeTab === "soft" ? (
                <div>
                  <p>{result.variations.find(v => v.type === "Soft Selling")?.text || "Gagal membangun template Soft Selling."}</p>
                </div>
              ) : activeTab === "hard" ? (
                <div>
                  <p>{result.variations.find(v => v.type === "Hard Selling")?.text || "Gagal membangun template Hard Selling."}</p>
                </div>
              ) : activeTab === "story" ? (
                <div>
                  <p>{result.variations.find(v => v.type === "Story Hook")?.text || "Gagal membangun template Story Hook."}</p>
                </div>
              ) : (
                <div>
                  <p>{result.variations.find(v => v.type === "WhatsApp Broadcast")?.text || "Gagal membangun template WhatsApp Broadcast."}</p>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex flex-wrap gap-3 items-center justify-between border-t border-zinc-900 pt-4">
              <div className="flex gap-2">
                {/* Copy Button */}
                <button
                  onClick={() => copyToClipboard(getActiveTextToShareAndCopy(), "active")}
                  className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-all"
                >
                  {copiedText === "active" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-400" />
                      <span>Berhasil Dikopi!</span>
                    </>
                  ) : (
                    <>
                      <Clipboard className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Salin Teks</span>
                    </>
                  )}
                </button>

                {/* Save to History Button */}
                <button
                  onClick={handleSaveToHistory}
                  disabled={saveLoading || savedSuccess}
                  className={`flex items-center gap-1.5 text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-all ${
                    savedSuccess 
                      ? "bg-zinc-900 border border-green-500/20 text-green-400" 
                      : "bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300"
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{saveLoading ? "Menyimpan..." : savedSuccess ? "Tersimpan di Riwayat" : "Simpan Riwayat"}</span>
                </button>
              </div>

              {/* Share Direct into WhatsApp */}
              <button
                onClick={shareToWhatsApp}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-500/10 cursor-pointer transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-white text-emerald-600" />
                <span>Kirim ke WhatsApp</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
