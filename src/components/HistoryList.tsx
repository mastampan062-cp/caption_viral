import React, { useState } from "react";
import { GeneratedCaption } from "../types";
import { db, hasFirebase } from "../firebase";
import { doc, deleteDoc } from "firebase/firestore";
import { 
  History, Trash2, Copy, Check, MessageCircle, 
  Search, Filter, CalendarDays, ExternalLink, Calendar 
} from "lucide-react";

interface HistoryListProps {
  userId: string | null;
  history: GeneratedCaption[];
  onDeleteHistory: (captionId: string) => void;
}

export default function HistoryList({ userId, history, onDeleteHistory }: HistoryListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPlatform, setFilterPlatform] = useState("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  const shareToWhatsApp = (text: string) => {
    const encodedText = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?text=${encodedText}`, "_blank");
  };

  const handleDelete = async (captionId: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus caption ini dari riwayat?")) {
      if (hasFirebase && userId) {
        try {
          await deleteDoc(doc(db, "captions", captionId));
          onDeleteHistory(captionId);
        } catch (err) {
          console.error("Gagal menghapus caption dari Firestore:", err);
        }
      } else {
        // Local storage delete
        const currentCapRaw = localStorage.getItem(`captions_${userId || "local"}`);
        if (currentCapRaw) {
          const current: GeneratedCaption[] = JSON.parse(currentCapRaw);
          const updated = current.filter(c => c.id !== captionId);
          localStorage.setItem(`captions_${userId || "local"}`, JSON.stringify(updated));
          onDeleteHistory(captionId);
        }
      }
    }
  };

  const filteredHistory = history.filter((item) => {
    const matchesSearch = 
      item.eventType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.captionText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.headline.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPlatform = 
      filterPlatform === "all" || item.platform.toLowerCase() === filterPlatform.toLowerCase();

    return matchesSearch && matchesPlatform;
  });

  return (
    <div id="history_panel" className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-5 mb-6">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <History className="w-5 h-5 text-amber-500" />
            Riwayat Pembuatan Caption
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Gunakan ulang, salin, atau bagikan kembali caption promosi undangan digital yang telah Anda hasilkan sebelumnya.
          </p>
        </div>
        <div className="text-xs text-zinc-500 font-mono bg-zinc-900 border border-zinc-800/80 px-2.5 py-1 rounded-full self-start">
          Total: {filteredHistory.length} rilis
        </div>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-6">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-zinc-550 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari kata kunci, headline, jenis acara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/30 text-zinc-300 text-xs transition-all"
          />
        </div>
        <div className="sm:col-span-4 relative">
          <Filter className="w-3.5 h-3.5 text-zinc-550 absolute left-3 top-1/2 -translate-y-1/2" />
          <select
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value)}
            className="w-full pl-8 pr-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-amber-500 focus:outline-none text-zinc-300 text-xs cursor-pointer appearance-none"
          >
            <option value="all">Semua Platform</option>
            <option value="instagram">Instagram</option>
            <option value="tiktok">TikTok</option>
            <option value="facebook">Facebook</option>
            <option value="whatsapp">WhatsApp</option>
          </select>
        </div>
      </div>

      {/* History Cards container */}
      {filteredHistory.length === 0 ? (
        <div className="text-center py-12 bg-zinc-900/50 border border-dashed border-zinc-850 rounded-xl">
          <p className="text-sm text-zinc-500">Tidak ada riwayat caption yang cocok ditemukan.</p>
        </div>
      ) : (
        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
          {filteredHistory.map((item) => {
            const formattedDate = new Date(item.createdAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric"
            });

            const shareText = `*${item.headline}*\n\n${item.captionText}\n\n${item.ctaText}\n\n${item.hashtags.join(" ")}`;

            return (
              <div 
                key={item.id} 
                className="bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800 rounded-xl p-5 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5">
                      <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md">
                        {item.eventType}
                      </span>
                      <span className="bg-zinc-800 text-zinc-300 border border-zinc-700/50 text-[10px] px-2 py-0.5 rounded-md">
                        {item.platform}
                      </span>
                      <span className="bg-zinc-800 text-zinc-400 text-[10px] px-2 py-0.5 rounded-md">
                        {item.tone}
                      </span>
                    </div>
                    <div className="text-[10px] text-zinc-500 flex items-center gap-1">
                      <CalendarDays className="w-3 h-3" />
                      {formattedDate}
                    </div>
                  </div>

                  <h3 className="text-zinc-200 font-bold text-sm mb-2">{item.headline}</h3>
                  <p className="text-zinc-400 text-xs leading-relaxed line-clamp-3 mb-3 whitespace-pre-wrap">
                    {item.captionText}
                  </p>

                  {item.hashtags && item.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {item.hashtags.map((tag, i) => (
                        <span key={i} className="text-[10px] text-zinc-500 font-mono">
                          {tag.startsWith("#") ? tag : `#${tag}`}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-zinc-850/30 pt-3 mt-1">
                  <div className="flex gap-2">
                    {/* Copy button */}
                    <button
                      onClick={() => handleCopy(shareText, item.id)}
                      className="flex items-center gap-1 hover:bg-zinc-800/80 text-zinc-400 hover:text-white px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-all border border-transparent hover:border-zinc-700/30"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-green-400" />
                          <span className="text-green-400 text-[11px] font-semibold">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>

                    {/* Share Button */}
                    <button
                      onClick={() => shareToWhatsApp(shareText)}
                      className="flex items-center gap-1 hover:bg-zinc-800/80 text-zinc-400 hover:text-emerald-400 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-all border border-transparent hover:border-emerald-500/10"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-current text-zinc-400 hover:text-emerald-400" />
                      <span>Kirim</span>
                    </button>
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="flex items-center gap-1 text-zinc-600 hover:text-red-400 hover:bg-red-500/5 p-2 rounded-lg cursor-pointer transition-all"
                    title="Hapus dari riwayat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
