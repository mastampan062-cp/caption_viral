import React, { useState } from "react";
import { Calendar, Compass, Eye, Heart, Hash, Sparkles, AlertCircle, Copy, Check } from "lucide-react";

export default function IdeaCalendar() {
  const [activeWeek, setActiveWeek] = useState<number>(1);
  const [activeDay, setActiveDay] = useState<string>("Senin");
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const weeks = [
    { id: 1, label: "Minggu 1: Edukasi & Pengenalan Masalah", desc: "Membahas masalah seputar cetak undangan konvensional vs digital." },
    { id: 2, label: "Minggu 2: Bukti Sosial & Kepercayaan", desc: "Menunjukkan review pembeli lain, testimoni, dan kisah sukses." },
    { id: 3, label: "Minggu 3: Kreativitas & Pamer Produk", desc: "Mempublikasikan demo video tema-tema premium terhits." },
    { id: 4, label: "Minggu 4: Konversi & Promo Mendesak", desc: "Memberi penawaran diskon, limit slot nikah, bonus souvenir." }
  ];

  const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

  // 4 weeks * 7 days content plan = 28 unique master promo plans
  const contentPlan: Record<number, Record<string, {
    theme: string;
    topic: string;
    visual: string;
    copyPrompt: string;
    hashtags: string[];
  }>> = {
    1: {
      "Senin": {
        theme: "Edukasi Kesulitan",
        topic: "Dilema cetak undangan konvensional yang sering salah cetak nama tamu.",
        visual: "Split screen foto tumpukan kertas undangan berdebu vs smartphone elegan memutar undangan website.",
        copyPrompt: "Baru tersadar gak sih? Cetak ratusan undangan fisik tapi pas disebar banyak nama salah atau gak sempat keantar. Capeknya dapet, biayanya bikin kantong seret. Yuk beralih ke undangan digital yang praktis, bisa direvisi instan kapan aja! ✨",
        hashtags: ["#nikahpraktis", "#tipspernikahan", "#undanganwebsitemurah", "#cegahribet"]
      },
      "Selasa": {
        theme: "Komparasi Harga",
        topic: "Biaya cetak kertas vs link undangan digital.",
        visual: "Desain infografis perbandingan biaya cetak Rp 2.000.000 vs undangan digital Rp 99.000 (Sisa uang bisa buat bulan madu!).",
        copyPrompt: "Pernikahan impian gak harus mahal! Hemat sampai jutaan rupiah dengan memangkas biaya cetak undangan fisik yang ujungnya berakhir di tempat sampah. Dialokasikan buat catering atau bulan madu pasti lebih berfaedah! 🍯💍",
        hashtags: ["#hematnikah", "#weddinghacks", "#undangankekinian", "#nikahhemat"]
      },
      "Rabu": {
        theme: "Fitur Unggulan",
        topic: "Navigasi peta rute lokasi (Google Maps) yang anti-nyasar.",
        visual: "Video screen record HP saat mengetuk tombol 'Petunjuk Lokasi' langsung masuk navigasi Google Maps akurat.",
        copyPrompt: "Kasihan kan tamu jauh-jauh datang tapi harus muter-muter nyasar karena peta undangan fisik buram? Pakai undangan digital website kami, tinggal klik tombol langsung meluncur dipandu maps akurasi tinggi! 📍🚗",
        hashtags: ["#undanganwebsite", "#fiturundangan", "#pernikahanbali", "#pernikahanjakarta"]
      },
      "Kamis": {
        theme: "Solusi Jarak Jauh",
        topic: "Menjangkau kerabat di luar kota dalam 1 detik.",
        visual: "Animasi pesawat kertas terbang dari HP ke penjuru dunia secara instan.",
        copyPrompt: "Punya teman sekolah di luar kota atau sanak saudara di luar pulau? Gak usah kirim pos yang mahal dan lambat. Kirim undangan digital tercantikmu lewat WhatsApp dalam 1 detik, pesan langsung sampai di genggaman mereka! ✈️📱",
        hashtags: ["#undangancerdas", "#undanganonline", "#undandigital", "#weddinginspiration"]
      },
      "Jumat": {
        theme: "Sunnah/Berkah",
        topic: "Pilih sebaran undangan ramah lingkungan (Paperless).",
        visual: "Slide estetik mengusung go green wedding concept.",
        copyPrompt: "Bismillah, memulai langkah suci pernikahan dengan niat baik menjaga bumi. Pilihan paperless wedding invitation menghemat berlembar-lembar pohon kertas. Sukses nikahnya, terselamatkan dunianya! 🌿🕌",
        hashtags: ["#gogreenwedding", "#undanganislami", "#nikahsyari", "#menikah"]
      },
      "Sabtu": {
        theme: "Behind the Scenes",
        topic: "Tunjukkan proses kustomisasi tema berkelas.",
        visual: "Video estetik timelapse desainer membuat layout undangan digital berornamen warna gold mewah.",
        copyPrompt: "Di balik keindahan undangan digital impian Anda, ada tim profesional yang merancang visualnya dengan penuh ketelitian. Mau request tema warna adat atau minimalis moderen? Kami siap wujudkan! 💻🎨",
        hashtags: ["#behindthescenes", "#desainundangan", "#pernikahanimpian", "#weddingguide"]
      },
      "Minggu": {
        theme: "Q&A Interaktif",
        topic: "Kapan waktu terbaik menyebar link undangan digital?",
        visual: "Foto model cincin pernikahan latar belakang blur dengan teks Q&A.",
        copyPrompt: "Sering ada yang nanya, idealnya menyebar undangan digital itu kapan sih? Jawabannya: 2-3 minggu sebelum acara ya! Supaya tamu Anda bisa menjadwalkan kehadiran dengan nyaman. Silakan diskusikan pembuatan undanganmu di admin! 🗓️✨",
        hashtags: ["#timelinepernikahan", "#undanganreels", "#weddingplanner", "#persiapannikah"]
      }
    },
    2: {
      "Senin": {
        theme: "Testimoni Hangat",
        topic: "Ulasan kepuasan dari pengantin baru.",
        visual: "Tangkapan layar chat WA klien mengucapkan terima kasih karena tamu memuji undangannya elegan dan musiknya bagus.",
        copyPrompt: "Seneng banget rasanya baca ulasan jujur ini! Kak Shanti dan suami puas karena saking estetiknya undangan mereka, banyak tamu yang ikutan tanya pesennya di mana. Terima kasih telah memercayakan hari besarmu bersama kami! 🥰💖",
        hashtags: ["#testimoniundangan", "#undandigitalviral", "#weddingreview", "#klienpuas"]
      },
      "Selasa": {
        theme: "Statistik Sebaran",
        topic: "Gak repot ngelist RSVP kehadiran dan amplop digital.",
        visual: "Ilustrasi grafik jumlah rsvp hadir yang tersusun rapi di dasbor tanpa rekap buku tamu manual.",
        copyPrompt: "Gak usah pusing bawa pulpen buat hitung sumbangan atau catat daftar hadir tamu. Sistem otomatis kami akan merekap RSVP kehadiran dan ucapan manis langsung di layar HP kamu. Praktis tiada tanding! 📊📱",
        hashtags: ["#bukutamudigital", "#fiturvip", "#undanganpraktis", "#modernwedding"]
      },
      "Rabu": {
        theme: "Pecahkan Mitos",
        topic: "Apakah undangan digital terkesan tidak sopan?",
        visual: "Teks dialog 'Undangan digital gak sopan ya?' vs 'Salah! Justru sopan banget kalau disebar pakai kata pengantar elegan'.",
        copyPrompt: "Mitos: Kirim undangan digital itu gak sopan. Faktanya: Undangan web kami difasilitasi kolom nama tamu khusus layaknya undangan fisik, lengkap dengan pembuka surat beradab. Jauh lebih personal dan santun! ✨📖",
        hashtags: ["#mitosnikah", "#etikaundangan", "#undandigitalklasik", "#weddingindonesia"]
      },
      "Kamis": {
        theme: "Kombinasi Galeri",
        topic: "Manfaat galeri foto pre-wedding tanpa cetak album.",
        visual: "Video interaktif swipe foto-foto pre-wedding di dalam layout undangan website.",
        copyPrompt: "Punya foto prewedding estetik tapi bingung mau dipamerin di mana aja selain feed? Pajang semuanya di galeri foto undangan digital kamu dengan efek slide romantis berlatar musik instrumen syahdu. 📸💕",
        hashtags: ["#preweddingphoto", "#ideprewedding", "#undanganfoto", "#romantis"]
      },
      "Jumat": {
        theme: "Keamanan Khusus",
        topic: "Fitur RSVP mencegah tamu gelap yang tak diundang.",
        visual: "Teks ilustrasi sistem proteksi pembatasan kuota tamu undangan.",
        copyPrompt: "Biaya catering membludak karena banyak tamu gelap menyelinap? Tenang, undangan digital kami mendukung fitur RSVP & Kode Batas Tamu agar kuota pernikahan Anda lebih aman terkendali! 🛡️🍽️",
        hashtags: ["#securitywedding", "#rsvpdigital", "#undangansafe", "#weddingplannerjakarta"]
      },
      "Sabtu": {
        theme: "Pilihan Musik",
        topic: "Rekomendasi backsound instrumental terfavorit.",
        visual: "Piringan hitam jadul berputar menampilkan list lagu romantis (Cody Fry, Taylor Swift, Maher Zain).",
        copyPrompt: "Satu hal yang bikin tamu betah scroll undangan website kamu adalah pemutar musik otomatis penenang jiwa. Lagu apa yang paling pas menggambarkan perjalanan cinta kalian? Hubungi kami sekarang dan request lagunya! 🎶🖤",
        hashtags: ["#musicwedding", "#lagupernikahan", "#undanganmusik", "#weddingaesthetic"]
      },
      "Minggu": {
        theme: "Momen Interaktif",
        topic: "Ucapan & doa restu nampak langsung di halaman tamu.",
        visual: "Screen record daftar ucapan selamat dari para sahabat yang terus bertambah secara real-time.",
        copyPrompt: "Buku tamu konvensional gampang hilang? Tenang, ucapan doa dari seluruh teman akan terabadikan selamanya secara digital di website undangan pernikahanmu. Jadi kenangan manis yang bisa dibaca kapan saja! 💌💫",
        hashtags: ["#doarestu", "#undangandigitalsurabaya", "#kisahcinta", "#undandigitalbandung"]
      }
    },
    3: {
      "Senin": {
        theme: "Fitur Premium",
        topic: "Efek animasi buka undangan eksklusif.",
        visual: "Frame HP menampilkan transisi amplop surat terbuka perlahan memancarkan efek partikel gold berkilau.",
        copyPrompt: "Kesan pertama adalah segalanya! Berikan kejutan visual mewah kepada calon tamu undangan Anda dengan transisi pembuka surat estetik yang modern ini. Ketuk link bio untuk melihat koleksi mahakarya kami! 💫💌",
        hashtags: ["#undanganpremium", "#desainlux", "#undandigitalmewah", "#amplopdigital"]
      },
      "Selasa": {
        theme: "Khitanan/Anak",
        topic: "Undangan khitanan lucu & ramah anak.",
        visual: "Template undangan khitanan dengan maskot kartun superhero yang ceria.",
        copyPrompt: "Si jagoan kecil mau khitanan? Rayakan syukuran dengan mengundang kerabat pakai undangan online animasi lucu bertema petualangan pahlawan super favorit si buah hati. Unik, riang, bikin bangga! 👦🕌⭐",
        hashtags: ["#undangankhitanan", "#khitananmasal", "#khitanananak", "#undanganlucu"]
      },
      "Rabu": {
        theme: "Ulang Tahun",
        topic: "Undangan ultah anak meriah.",
        visual: "Desain undangan ulang tahun bertabur balon pastel menggemaskan.",
        copyPrompt: "Yuk buat momen ulang tahun si kecil tak terlupakan! Sebar undangan pesta terimut tanpa batasan kuota lewat satu ketukan jari. Tamu bisa langsung RSVP agar persiapan pesta ulang tahun makin matang! 🎈🎂🎁",
        hashtags: ["#undanganultah", "#ulangtahunanak", "#birthdayinvitation", "#undangankartun"]
      },
      "Kamis": {
        theme: "Seminar/Launching",
        topic: "Keanggunan formal untuk peluncuran bisnis.",
        visual: "Desain undangan peluncuran bisnis / grand launching yang bersih beraksen korporat minimalis.",
        copyPrompt: "Bangun kredibilitas event bisnis atau launching brand Anda dengan undangan elektronik profesional. Terintegrasi rsvp kehadiran kolega, konfirmasi kehadiran, dan tautan agenda konferensi lengkap! 👔💼📈",
        hashtags: ["#undanganbisnis", "#businessinvitation", "#grandlaunching", "#undanganrapat"]
      },
      "Jumat": {
        theme: "Kombinasi Musik",
        topic: "Katalog Backsound Wedding Sholawat.",
        visual: "Latar masjid estetik dengan gelombang suara audio memutar instrumen sholawat syahdu.",
        copyPrompt: "Keindahan walimah Al-Barakah kian terpancar dengan iringan sholawat pernikahan menyentuh hati di undangan Islami Anda. Ciptakan atmosfer sejuk bagi siapa saja yang membaca undangan pernikahan berkah ini. 🕌✨",
        hashtags: ["#undanganislami", "#muslimwedding", "#walimahsyari", "#sholawatpernikahan"]
      },
      "Sabtu": {
        theme: "Carousel Fitur",
        topic: "Penunjuk waktu hitung mundur (Countdown timer).",
        visual: "Animasi jam bergerak hitung mundur di layar utama halaman pengantin.",
        copyPrompt: "Bikin sensasi rasa tak sabar menanti hari H dengan fitur countdown timer otomatis. Setiap detik kian mendekatkan kita pada pelaminan agung yang dinanti-nanti! Booking slot pembuatan undanganmu seketika! ⏳💍",
        hashtags: ["#weddingcountdown", "#undangancountdown", "#timelinepernikahan", "#unik"]
      },
      "Minggu": {
        theme: "Interaksi Tamu",
        topic: "Kolom Sumbangan / Kado / Amplop Online.",
        visual: "Transisi pop-up amplop digital menunjukkan barcode e-wallet atau nomor rekening bank klien yang rapi dan aman.",
        copyPrompt: "Tamu dari jauh gak bisa hadir tapi tetep pengen kasih hadiah? Fitur dompet digital dan kirim kado langsung dalam undangan website kami menyajikan kemudahan transfer kado tanpa mengurangi kekhidmatan momen kesucian. 🎁💳",
        hashtags: ["#amploponline", "#hadiahpernikahan", "#undandigitaljogja", "#undangandigitalsemarang"]
      }
    },
    4: {
      "Senin": {
        theme: "Promo Awal Pekan",
        topic: "Hari Senin Semangat Nikah, Diskon 50%.",
        visual: "Teks diskon benderang warna neon emas berputar 360 derajat.",
        copyPrompt: "Mulai Seninmu dengan keputusan cerdas! Amankan promosi pembuatan undangan website paket lengkap diskon 50% khusus pendaftaran hari ini. Hubungi kami langsung dan kunci promosi pernikahan idamanmu! 🚨💸",
        hashtags: ["#promoundangan", "#diskonpernikahan", "#pakethematnikah", "#hariini"]
      },
      "Selasa": {
        theme: "Waktu Mepet",
        topic: "Pengerjaan super kilat kilat kilat.",
        visual: "Video dramatis jam pasir mengalir deras.",
        copyPrompt: "Hari H pernikahan tinggal seminggu tapi belum sempat sebar undangan? Jangan khawatir panic-buyers! Jasa pembuatan undangan website kami menyediakan layanan kilat 10 Jam Jadi. Bebas panik, silakan klik link WA! ⚡⏱️",
        hashtags: ["#undangankilat", "#cepatjadi", "#prosesinstan", "#weddingsolution"]
      },
      "Rabu": {
        theme: "Kunci Harga",
        topic: "Pesan sekarang, bisa dipakai buat tahun depan.",
        visual: "Gambar gembok emas mengunci tulisan 'Harga Normal Rp 350.000, Dikunci Rp 99.000'.",
        copyPrompt: "Rencana nikah akhir tahun depan tapi takut harga naik? Amankan promo diskon sekarang, pengerjaan bisa dilakukan kapan saja saat data pengantin Anda lengkap! Lebih aman, hemat, dan tenang pikiran. 🔐💸",
        hashtags: ["#bookingpromo", "#tipsnikahhemat", "#jasaundangan", "#pernikahan2026"]
      },
      "Kamis": {
        theme: "Bonus Tambahan",
        topic: "Custom nama domain undangan sesuai nama pengantin.",
        visual: "Tampilan browser mengetik domain dinda-farhan.invitation.com.",
        copyPrompt: "Promo Spesial Kamis Manis! Buat undangan pernikahan digitalmu sekarang dan dapatkan custom subdomain premium eksklusif GRATIS sesuai nama panjang kalian berdua. Jauh lebih personal dan berkelas! 🌐💍",
        hashtags: ["#undanganwebsite", "#customlink", "#domainundangan", "#brandingpernikahan"]
      },
      "Jumat": {
        theme: "Paket Rezeki",
        topic: "Undangan digital gratis untuk syukuran aqiqah / anak yatim.",
        visual: "Bayi mungil tersenyum dengan latar awan estetik.",
        copyPrompt: "Jumat berkah penuh ketenteraman! Dapatkan bonus harga paket bundling spesial Aqiqah + Wedding untuk menyambut sang buah hati dengan penuh kebahagiaan tanpa bikin pengeluaran bocor. Konsultasikan di WA! 🕌🕊️",
        hashtags: ["#jumatberkah", "#undanganaqiqah", "#syukuranaqiqah", "#aqiqahanak"]
      },
      "Sabtu": {
        theme: "Krisis Konversi",
        topic: "Sisa kuota pengerjaan sisa sedikit.",
        visual: "Foto tumpukan handphone admin membalas ribuan chat klien dengan tulisan 'Sisa 2 Slot Khusus Sabtu Ini'.",
        copyPrompt: "Mohon maaf pendaftaran slot custom tema kilat akhir pekan ini tersisa 2 antrean terakhir saja. Hubungi kontak admin di profil sekarang agar tidak tergeser oleh calon pengantin lainnya! 🚨📲",
        hashtags: ["#slotterbatas", "#antreanvipc", "#undanganviral", "#weddingplannerbali"]
      },
      "Minggu": {
        theme: "Spesial Menikah",
        topic: "Tantangan nikah tanpa drama kertas menumpuk.",
        visual: "Buku catatan pernikahan mewah berornamen mewah bersanding dengan laptop.",
        copyPrompt: "Awal bulan madu tenang tanpa tumpukan kertas tak terpakai. Jadikan kesucian janji pernikahan Anda lebih rapi, modern, dan terdokumentasi teratur. Buat undangan digital impianmu malam ini juga! 🌙💍✨",
        hashtags: ["#menikahidaman", "#undandigital", "#bebasrepot", "#undanganterbaik"]
      }
    }
  };

  const activePlan = contentPlan[activeWeek]?.[activeDay] || contentPlan[1]["Senin"];

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => {
      setCopiedText(null);
    }, 2000);
  };

  return (
    <div id="calendar_panel" className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
      {/* Background Accent */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl -z-10"></div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900 pb-5 mb-6">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-500" />
            Kalender Konten Promosi Undangan Digital
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Panduan strategi konten media sosial terstuktur selama 4 minggu untuk mendongkrak penjualan jasa undangan digital Anda.
          </p>
        </div>
      </div>

      {/* Week Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-6">
        {weeks.map((wk) => (
          <button
            key={wk.id}
            onClick={() => {
              setActiveWeek(wk.id);
              // reset day to Monday to avoid failures
            }}
            className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${
              activeWeek === wk.id
                ? "bg-amber-500/10 border-amber-500/50 text-amber-400"
                : "bg-zinc-900 border-zinc-850 hover:border-zinc-805 text-zinc-400"
            }`}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider block text-amber-500 mb-0.5">Minggu {wk.id}</span>
            <span className="text-xs font-bold block truncate">{wk.label.split(":")[1] || wk.label}</span>
          </button>
        ))}
      </div>

      {/* Strategy Description Banner */}
      <div className="p-4 bg-zinc-900 border border-zinc-850 rounded-xl mb-6 flex items-start gap-2.5">
        <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">Fokus Strategi Minggu Ini:</span>
          <p className="text-xs text-zinc-350 mt-0.5">{weeks.find(w => w.id === activeWeek)?.desc}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Days of the Week Column */}
        <div className="lg:col-span-3 flex lg:flex-col overflow-x-auto lg:overflow-x-visible gap-1.5 pb-2 lg:pb-0 scrollbar-none">
          {days.map((day) => (
            <button
              key={day}
              onClick={() => setActiveDay(day)}
              className={`px-4 py-3 text-left rounded-xl text-xs font-medium shrink-0 lg:shrink-0 cursor-pointer transition-all ${
                activeDay === day
                  ? "bg-amber-500 text-zinc-950 font-bold shadow-md shadow-amber-500/10"
                  : "bg-zinc-900 text-zinc-400 border border-zinc-850/80 hover:bg-zinc-850"
              }`}
            >
              🗓️ {day}
            </button>
          ))}
        </div>

        {/* Selected Content Details Bento */}
        <div className="lg:col-span-9 bg-zinc-900/60 border border-zinc-850 rounded-2xl p-6 flex flex-col justify-between shadow-inner">
          <div className="space-y-5">
            {/* Theme & Topic header */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-zinc-800 pb-4">
              <div>
                <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-0.5">Hub Tema Konten</span>
                <span className="text-sm font-bold text-amber-400 flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5" />
                  {activePlan.theme}
                </span>
              </div>
              <div>
                <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-0.5">Topik Bahasan</span>
                <span className="text-xs text-zinc-300 font-medium block">
                  {activePlan.topic}
                </span>
              </div>
            </div>

            {/* Visual Hook Cue */}
            <div className="p-4 bg-zinc-950 border border-zinc-850 rounded-xl">
              <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-widest block mb-1 flex items-center gap-1">
                <Eye className="w-3 h-3 text-zinc-500" />
                Ide Visual / Gambar / Konten Video Reels-TikTok
              </span>
              <p className="text-xs text-zinc-300 leading-relaxed font-sans font-medium">
                {activePlan.visual}
              </p>
            </div>

            {/* Prompt Copy Draft */}
            <div className="relative">
              <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-widest block mb-1.5 flex items-center gap-1">
                <Heart className="w-3 h-3 text-zinc-500" />
                Draft Copywriting Swipe / Captions Hook
              </span>
              <div className="bg-zinc-950 p-4 border border-zinc-850 rounded-xl text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed font-sans relative select-all pr-12 max-h-[140px] overflow-y-auto">
                {activePlan.copyPrompt}
                
                <button
                  onClick={() => handleCopyText(activePlan.copyPrompt, "hook")}
                  className="absolute right-3.5 top-3.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg p-2 text-zinc-400 hover:text-white cursor-pointer transition-all"
                  title="Salin Draft Copy"
                >
                  {copiedText === "hook" ? (
                    <Check className="w-3.5 h-3.5 text-green-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Recommended Hashtags */}
            <div>
              <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-widest block mb-1.5 flex items-center gap-1">
                <Hash className="w-3 h-3 text-zinc-500" />
                Saran Hashtags
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activePlan.hashtags.map((tag, idx) => (
                  <span key={idx} className="bg-zinc-950/80 border border-zinc-855 text-zinc-400 font-mono text-[10px] px-2.5 py-1 rounded-md">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="text-[10px] text-zinc-550 border-t border-zinc-850/30 pt-4 mt-6 flex items-center gap-1 justify-end font-mono">
            <AlertCircle className="w-3 h-3" />
            Fokus kampanye: Mulailah jadwalkan postingan ini di jam istirahat makan siang (12:00) atau malam (19:00).
          </div>
        </div>
      </div>
    </div>
  );
}
