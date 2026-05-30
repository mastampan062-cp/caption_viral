import React, { useState, useEffect } from "react";
import { CustomBranding, GeneratedCaption } from "./types";
import { 
  db, auth, hasFirebase, loginWithGoogle, logoutUser 
} from "./firebase";
import { collection, query, where, orderBy, onSnapshot, doc, getDoc } from "firebase/firestore";
import { 
  Sparkles, Wand2, Megaphone, Calendar, History, Settings, 
  LogOut, LogIn, Cloud, Laptop, Flame, Copy, Heart, Phone, FileSignature
} from "lucide-react";

// Import modular subcomponents
import Dashboard from "./components/Dashboard";
import CaptionGenerator from "./components/CaptionGenerator";
import HistoryList from "./components/HistoryList";
import CtaLibrary from "./components/CtaLibrary";
import IdeaCalendar from "./components/IdeaCalendar";

export default function App() {
  const [activeTab, setActiveTab] = useState<"generate" | "cta" | "calendar" | "history" | "branding">("generate");
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // App-wide state
  const [branding, setBranding] = useState<CustomBranding>({
    userId: "",
    businessName: "",
    whatsappNumber: "",
    promoText: "",
    promoLink: ""
  });
  const [historyList, setHistoryList] = useState<GeneratedCaption[]>([]);
  const [loadingSession, setLoadingSession] = useState(true);

  // Initialize and load localStorage fallbacks
  useEffect(() => {
    // 1. Initial Local Data Loading
    const localBranding = localStorage.getItem("branding_local");
    if (localBranding) {
      setBranding(JSON.parse(localBranding));
    } else {
      setBranding({
        userId: "local",
        businessName: "Amora Invitation",
        whatsappNumber: "6281234567890",
        promoText: "Diskon 50% khusus pemesanan hari ini!",
        promoLink: "https://amorainvitation.com/promo"
      });
    }

    const localCaptions = localStorage.getItem("captions_local");
    if (localCaptions) {
      setHistoryList(JSON.parse(localCaptions));
    }

    setLoadingSession(false);

    // 2. Firebase Observer integration
    if (hasFirebase && auth) {
      const unsubscribe = auth.onAuthStateChanged(async (user: any) => {
        setCurrentUser(user);
        if (user) {
          // Sync branding from Firestore
          try {
            const userDoc = await getDoc(doc(db, "users", user.uid));
            if (userDoc.exists()) {
              setBranding(userDoc.data() as CustomBranding);
            } else {
              // Create default branding profile for new cloud users
              const defaultCloudBranding = {
                userId: user.uid,
                businessName: "Layanan Undangan Digital",
                whatsappNumber: "6281234567890",
                promoText: "Amankan promo hari bahagia Anda!",
                promoLink: ""
              };
              setBranding(defaultCloudBranding);
            }
          } catch (err) {
            console.error("Gagal sinkron data user dari Firestore:", err);
          }

          // Real-time subscribe to saved captions list
          const captionsQuery = query(
            collection(db, "captions"),
            where("userId", "==", user.uid),
            orderBy("createdAt", "desc")
          );

          const unsubscribeCaptions = onSnapshot(captionsQuery, (snapshot) => {
            const list: GeneratedCaption[] = [];
            snapshot.forEach((doc) => {
              list.push(doc.data() as GeneratedCaption);
            });
            setHistoryList(list);
          }, (err) => {
            console.error("Gagal mendengarkan snapshot captions:", err);
          });

          return () => {
            unsubscribeCaptions();
          };
        } else {
          // Clear cloud historical caches on log out
          const offlineCaptions = localStorage.getItem("captions_local");
          setHistoryList(offlineCaptions ? JSON.parse(offlineCaptions) : []);
        }
      });

      return () => unsubscribe();
    }
  }, []);

  const handleUpdateBranding = (updatedBranding: CustomBranding) => {
    setBranding(updatedBranding);
    if (!currentUser) {
      localStorage.setItem("branding_local", JSON.stringify(updatedBranding));
    }
  };

  const handleNewCaptionSaved = (newCaption: GeneratedCaption) => {
    setHistoryList((prev) => [newCaption, ...prev]);
    if (!currentUser) {
      const localCaptions = localStorage.getItem("captions_local");
      const current: GeneratedCaption[] = localCaptions ? JSON.parse(localCaptions) : [];
      current.unshift(newCaption);
      localStorage.setItem("captions_local", JSON.stringify(current));
    }
  };

  const handleDeleteCaptionFromHistory = (captionId: string) => {
    setHistoryList((prev) => prev.filter(item => item.id !== captionId));
  };

  const handleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (err: any) {
      const errMsg = err?.message || String(err);
      alert(`Autentikasi gagal.\n\nDetail Error: ${errMsg}\n\nPenyebab umum:\n1. Domain website belum didaftarkan di Firebase Console (Authorized Domains).\n2. Metode Google Sign-In belum diaktifkan di Firebase Console > Authentication > Sign-in method.`);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      localStorage.removeItem("branding_local");
      localStorage.removeItem("captions_local");
      window.location.reload();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-300 font-sans selection:bg-amber-450 selection:text-zinc-950 flex flex-col justify-between">
      
      {/* HEADER NAVIGATION BAR */}
      <nav id="navbar" className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50 px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/10">
              <Flame className="w-5 h-5 text-zinc-950 fill-zinc-910" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-white flex items-center gap-1.5">
                Caption Viral
                <span className="text-[10px] font-bold uppercase py-0.5 px-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded">AI</span>
              </span>
              <p className="text-[10px] text-zinc-500 hidden sm:block">AI-Powered Caption Generator Undangan Digital</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Database status indicator */}
            <div className="hidden md:flex items-center gap-1.5 text-xs bg-zinc-900 border border-zinc-800 rounded-full px-3.5 py-1.5">
              {hasFirebase ? (
                <>
                  <Cloud className="w-3.5 h-3.5 text-green-400" />
                  <span className="text-zinc-300 font-medium">Cloud Database Connected</span>
                </>
              ) : (
                <>
                  <Laptop className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                  <span className="text-amber-400/90 font-medium">Local Browser Sandbox</span>
                </>
              )}
            </div>

            {/* Firebase auth engine */}
            {hasFirebase && (
              <div>
                {currentUser ? (
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col items-end hidden sm:flex">
                      <span className="text-xs font-semibold text-zinc-200">{currentUser.displayName || "Pengguna Cloud"}</span>
                      <span className="text-[9px] text-zinc-500">{currentUser.email}</span>
                    </div>
                    {currentUser.photoURL ? (
                      <img 
                        src={currentUser.photoURL} 
                        alt="Avatar User" 
                        className="w-8 h-8 rounded-full border border-zinc-800"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-zinc-850 flex items-center justify-center font-bold text-zinc-400 text-xs uppercase border border-zinc-700">
                        {currentUser.displayName?.[0] || "U"}
                      </div>
                    )}
                    <button 
                      onClick={handleLogout}
                      className="p-1.5 text-zinc-500 hover:text-red-400 transition-all cursor-pointer rounded-lg hover:bg-zinc-900"
                      title="Keluar Akun"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleLogin}
                    className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-250 hover:text-white px-4 py-2 font-medium rounded-xl text-xs cursor-pointer transition-all"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Masuk Google</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* CORE FRAME CONTAINER */}
      <main className="flex-1 px-4 sm:px-8 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Brand Presentation Hero & Promo statistics banner */}
          <div className="bg-gradient-to-r from-zinc-950 via-zinc-910 to-zinc-950 rounded-2xl border border-zinc-900 p-6 sm:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.02),transparent)] pointer-events-none"></div>
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-500 tracking-widest block mb-1">Rancang Copywriting Undangan Idaman</span>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
                Generator Caption Viral Undangan Digital
              </h1>
              <p className="text-zinc-400 text-xs sm:text-sm max-w-2xl mt-2 font-normal leading-relaxed">
                Asisten AI khusus Copywriting terdepan bagi Wedding Organizer, Kreator Undangan, Media Sosial Admin, dan Pelaku Kreatif demi lonjakan konversi pesanan.
              </p>
            </div>
            
            {/* Mini Dashboard Stat Grid */}
            <div className="grid grid-cols-2 gap-4 w-full md:w-auto shrink-0 border-t md:border-t-0 md:border-l border-zinc-900 pt-4 md:pt-0 md:pl-8">
              <div>
                <span className="text-[9px] uppercase tracking-wider font-bold text-zinc-500">Profil Aktif</span>
                <span className="text-xs font-bold text-amber-400/90 block mt-0.5 truncate max-w-[150px]">
                  {branding.businessName || "Belum Dikonfigurasi"}
                </span>
              </div>
              <div>
                <span className="text-[9px] uppercase tracking-wider font-bold text-zinc-500">Tersimpan</span>
                <span className="text-xs font-bold text-zinc-200 block mt-0.5">
                  {historyList.length} Caption
                </span>
              </div>
            </div>
          </div>

          {/* APPLICATION TAB SELECT BAR */}
          <div className="flex overflow-x-auto gap-2 bg-zinc-950 border border-zinc-900 p-2 rounded-2xl scrollbar-none">
            <button
              onClick={() => setActiveTab("generate")}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs shrink-0 cursor-pointer transition-all ${
                activeTab === "generate"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 shadow-lg shadow-amber-500/10"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900/50"
              }`}
            >
              <Wand2 className="w-4 h-4 shrink-0" />
              <span>AI Caption Generator</span>
            </button>

            <button
              onClick={() => setActiveTab("cta")}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs shrink-0 cursor-pointer transition-all ${
                activeTab === "cta"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 shadow-lg shadow-amber-500/10"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900/50"
              }`}
            >
              <Megaphone className="w-4 h-4 shrink-0" />
              <span>Pustaka CTA</span>
            </button>

            <button
              onClick={() => setActiveTab("calendar")}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs shrink-0 cursor-pointer transition-all ${
                activeTab === "calendar"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 shadow-lg shadow-amber-500/10"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900/50"
              }`}
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Kalender Konten</span>
            </button>

            <button
              onClick={() => setActiveTab("history")}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs shrink-0 cursor-pointer transition-all ${
                activeTab === "history"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 shadow-lg shadow-amber-500/10"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900/50"
              }`}
            >
              <History className="w-4 h-4 shrink-0" />
              <span>Riwayat Caption</span>
            </button>

            <button
              onClick={() => setActiveTab("branding")}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs shrink-0 cursor-pointer transition-all ml-auto ${
                activeTab === "branding"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 shadow-lg shadow-amber-500/10"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900/50"
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Profil Branding</span>
            </button>
          </div>

          {/* DYNAMIC REACT VIEW INJECTOR */}
          <div className="transition-all duration-300">
            {activeTab === "generate" && (
              <CaptionGenerator 
                userId={currentUser?.uid || null} 
                branding={branding}
                onCaptionSaved={handleNewCaptionSaved}
              />
            )}

            {activeTab === "cta" && (
              <CtaLibrary 
                businessName={branding.businessName}
                whatsappNumber={branding.whatsappNumber}
              />
            )}

            {activeTab === "calendar" && (
              <IdeaCalendar />
            )}

            {activeTab === "history" && (
              <HistoryList 
                userId={currentUser?.uid || null}
                history={historyList}
                onDeleteHistory={handleDeleteCaptionFromHistory}
              />
            )}

            {activeTab === "branding" && (
              <Dashboard 
                userId={currentUser?.uid || null}
                branding={branding}
                onUpdateBranding={handleUpdateBranding}
              />
            )}
          </div>

        </div>
      </main>

      {/* FOOTER METADATA AND SIGNATURE */}
      <footer className="border-t border-zinc-900 py-6 px-4 bg-zinc-950 text-center">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-zinc-550 font-sans">
            &copy; 2026 Caption Viral AI by Google AI Studio. Hak cipta dilindungi undang-undang.
          </p>
          <div className="text-[11px] text-zinc-550 font-mono flex items-center gap-2">
            <span>Baku-Kunci: Express Full-stack Mode</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
