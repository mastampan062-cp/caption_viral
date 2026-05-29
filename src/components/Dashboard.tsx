import React, { useState, useEffect } from "react";
import { CustomBranding } from "../types";
import { db, hasFirebase } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { Sparkles, Save, Landmark, Phone, Gift, Link, Check, AlertTriangle } from "lucide-react";

interface DashboardProps {
  userId: string | null;
  branding: CustomBranding;
  onUpdateBranding: (branding: CustomBranding) => void;
}

export default function Dashboard({ userId, branding, onUpdateBranding }: DashboardProps) {
  const [form, setForm] = useState<CustomBranding>({ ...branding });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm({ ...branding });
  }, [branding]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSaved(false);

    const updatedBranding: CustomBranding = {
      ...form,
      updatedAt: new Date().toISOString()
    };

    if (hasFirebase && userId) {
      try {
        await setDoc(doc(db, "users", userId), {
          ...updatedBranding,
          userId,
          createdAt: branding.createdAt || new Date().toISOString()
        });
        onUpdateBranding(updatedBranding);
        setSaved(true);
      } catch (err) {
        console.error("Gagal menyimpan profil branding ke Firestore:", err);
      } finally {
        setLoading(false);
      }
    } else {
      // Fallback Local Storage
      localStorage.setItem(`branding_${userId || "local"}`, JSON.stringify(updatedBranding));
      onUpdateBranding(updatedBranding);
      setSaved(true);
      setLoading(false);
    }

    setTimeout(() => {
      setSaved(false);
    }, 3000);
  };

  return (
    <div id="dashboard_panel" className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Visual Accents */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -z-10"></div>
      
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-100 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          Brand Branding & Promosi
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Sesuaikan profil layanan undangan digital Anda agar AI menyertakan nama bisnis, kontak, dan tautan promo otomatis pada setiap caption.
        </p>
      </div>

      {!hasFirebase && (
        <div className="flex items-start gap-3 bg-zinc-900 border border-amber-500/20 rounded-xl p-4 mb-6">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-amber-400">Mode Simulasi Lokal Aktif</p>
            <p className="text-xs text-zinc-400 mt-0.5">
              Hubungkan database Firebase di tab Secrets / Pengaturan web untuk mengaktifkan sinkronisasi database cloud permanen. Saat ini data Anda disimpan aman di browser.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Business Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5 text-zinc-500" />
              Nama Usaha / Jasa Undangan
            </label>
            <input
              id="biz_name_input"
              type="text"
              required
              placeholder="Contoh: Amora Wedding & Digital Invitation"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/30 text-zinc-200 text-sm transition-all placeholder:text-zinc-600"
            />
          </div>

          {/* WhatsApp Contact */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-zinc-500" />
              Nomer WhatsApp (Gunakan Kode Negara)
            </label>
            <input
              id="wa_number_input"
              type="text"
              required
              placeholder="Contoh: 6281234567890"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/30 text-zinc-200 text-sm transition-all placeholder:text-zinc-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Promo Text */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 text-zinc-500" />
              Teks Promo/Penawaran Spesial (Opsional)
            </label>
            <input
              id="promo_text_input"
              type="text"
              placeholder="Contoh: Diskon 50% khusus bulan ini / Free 3 tema premium!"
              value={form.promoText}
              onChange={(e) => setForm({ ...form, promoText: e.target.value })}
              className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/30 text-zinc-200 text-sm transition-all placeholder:text-zinc-600"
            />
          </div>

          {/* Promo Links */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Link className="w-3.5 h-3.5 text-zinc-500" />
              Link Website / Katalog Promo (Opsional)
            </label>
            <input
              id="promo_link_input"
              type="text"
              placeholder="Contoh: https://amorainvitation.com/promo"
              value={form.promoLink}
              onChange={(e) => setForm({ ...form, promoLink: e.target.value })}
              className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/30 text-zinc-200 text-sm transition-all placeholder:text-zinc-600"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            id="save_branding_btn"
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-semibold px-6 py-3 rounded-xl shadow-lg shadow-amber-500/10 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-zinc-950 border-t-transparent animate-spin rounded-full"></span>
            ) : saved ? (
              <Check className="w-4 h-4" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {loading ? "Menyimpan..." : saved ? "Tersimpan!" : "Simpan Pengaturan Branding"}
          </button>
        </div>
      </form>
    </div>
  );
}
