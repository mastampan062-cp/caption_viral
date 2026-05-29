import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini Client Lazily to prevent startup crashes when API key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in environment variables. Generating mock-enhanced AI outputs for simulation mode.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // API Endpoint to Generate Captions
  app.post("/api/generate", async (req, res) => {
    try {
      const { 
        eventType, 
        tone, 
        platform, 
        businessName, 
        whatsappNumber, 
        promoText, 
        promoLink, 
        customNote 
      } = req.body;

      if (!eventType || !tone || !platform) {
        return res.status(400).json({ error: "Kolom Event Type, Tone, dan Platform wajib diisi!" });
      }

      // 1. Construct system and user prompt
      const systemInstruction = 
        "Anda adalah seorang Copywriter dan Ahli Pemasaran Senior khusus bisnis Undangan Digital (Wedding Invitation, Undangan Pernikahan, Web Undangan, Video Undangan). " +
        "Tugas Anda adalah membuat headline, caption utama yang viral dan menarik perhatian (dalam Bahasa Indonesia), hashtags viral, call to action (CTA), dan 4 variasi caption kreatif lainnya (Soft Selling, Hard Selling, Story, WhatsApp Broadcast). " +
        "Semua teks harus disajikan secara profesional, estetis, dan kaya akan emoji yang relevan.";

      let userPrompt = `Buatlah caption promosi undangan digital dengan detail berikut:
- Jenis Acara Undangan: ${eventType}
- Gaya Bahasa (Tone): ${tone}
- Optimasi Platform Utama: ${platform}
`;

      if (businessName) {
        userPrompt += `- Nama Jasa/Bisnis: ${businessName}\n`;
      }
      if (whatsappNumber) {
        userPrompt += `- Kontak WhatsApp: ${whatsappNumber}\n`;
      }
      if (promoText) {
        userPrompt += `- Penawaran/Promo Spesial: ${promoText}\n`;
      }
      if (promoLink) {
        userPrompt += `- Link Promosi/Website: ${promoLink}\n`;
      }
      if (customNote) {
        userPrompt += `- Catatan Tambahan Pengguna: ${customNote}\n`;
      }

      userPrompt += `\nHasilkan data respon dalam format JSON yang wajib memenuhi schema yang diminta.`;

      // 2. Check if API Key is configured. If not, generate a high-quality fallback template based on properties.
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        // High-quality mock fallback for preview without API key configuration
        const mockResponse = generateFallbackCaption(eventType, tone, platform, businessName, whatsappNumber, promoText, promoLink, customNote);
        return res.json(mockResponse);
      }

      const ai = getGeminiClient();

      // 3. Generate content with structured JSON schema
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { 
                type: Type.STRING, 
                description: "Headline promosi yang menarik, berani, mendesak, atau menyentuh emosi" 
              },
              captionText: { 
                type: Type.STRING, 
                description: "Caption utama yang viral, lengkap dengan ajakan membaca cerita, layout rapi dengan baris baru, dan bertabur emoji" 
              },
              hashtags: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "5-10 hashtags viral terpopuler untuk undangan digital dan pernikahan" 
              },
              ctaText: { 
                type: Type.STRING, 
                description: "Call to Action (CTA) persuasif menyertakan kontak WA atau tautan jika disediakan" 
              },
              variations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { 
                      type: Type.STRING, 
                      description: "Jenis variasi: 'Soft Selling', 'Hard Selling', 'Story Hook', atau 'WhatsApp Broadcast'" 
                    },
                    text: { 
                      type: Type.STRING, 
                      description: "Isi teks alternatif lengkap" 
                    }
                  },
                  required: ["type", "text"]
                },
                description: "Daftar 4 versi variasi alternatif untuk taktik konten yang berbeda"
              }
            },
            required: ["headline", "captionText", "hashtags", "ctaText", "variations"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Gemini API menghasilkan respon kosong.");
      }

      const resultData = JSON.parse(responseText.trim());
      return res.json(resultData);

    } catch (error: any) {
      console.error("Kesalahan API Caption Generator:", error);
      return res.status(500).json({ 
        error: "Terjadi kesalahan saat memproses caption dengan AI.",
        details: error?.message || String(error)
      });
    }
  });

  // Mock Caption Generator for Pre-configured Simulation
  function generateFallbackCaption(
    eventType: string, 
    tone: string, 
    platform: string, 
    businessName: string = "Layanan Undangan", 
    whatsappNumber: string = "", 
    promoText: string = "", 
    promoLink: string = "", 
    customNote: string = ""
  ) {
    const biz = businessName || "Undangan Kita Digital";
    const wa = whatsappNumber ? `Hubungi kami di WA: ${whatsappNumber}` : "Hubungi Admin kami sekarang";
    const pText = promoText ? `🎁 SPESIAL: ${promoText}` : "💍 Solusi Undangan Hemat & Mewah!";
    const pLink = promoLink ? `Klik Link: ${promoLink}` : "Amankan kuota nikahmu tanggal ini!";
    
    // Core tone styling
    let mainBody = "";
    let hLine = "";
    let cta = `👉 Tetapkan jadwal & buat sekarang! ${wa}. ${pLink}`;

    if (tone === "Elegant") {
      hLine = `✨ Sentuhan Kemewahan untuk Hari Istimewa Anda ✨`;
      mainBody = `Sambut hari bahagia dengan keanggunan yang abadi. ${biz} menghadirkan undangan website berkelas premium yang dirancang eksklusif untuk Anda.\n\n` +
        `Kenapa memilih kami?\n` +
        `💎 Desain Modern & Minimalis\n` +
        `🎵 Musik Latar Eksklusif\n` +
        `📸 Galeri Foto & Video Sinematik\n` +
        `💌 RSVP & Ucapan Digital Real-time\n\n` +
        `Bagikan kabar bahagia Anda secara elegan dan tak terlupakan kepada kerabat tercinta. ${pText}`;
    } else if (tone === "Romantic") {
      hLine = `💝 Satukan Dua Hati dalam Lembar Cerita Digital yang Manis 💝`;
      mainBody = `Dari mata turun ke hati, dari janji suci berujung di pelaminan indah. Abadikan kisah cinta romantis Anda dalam undangan digital premium dari ${biz}.\n\n` +
        `Setiap scroll adalah kenangan, setiap ketukan adalah doa. Kirimkan undangan seindah cinta Anda dengan fitur galeri cinta, kisah cinta interaktif, dan hitung mundur hari bahagia.\n\n` +
        `Biarkan kerabat meraba hangatnya cinta kalian sejak membuka undangan pertama kali! ${pText}`;
    } else if (tone === "Islamic") {
      hLine = `🕋 Membina Khidmatnya Ibadah Terpanjang Menuju Jannah 🕋`;
      mainBody = `"Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya..." (QS. Ar-Rum: 21)\n\n` +
        `Bismillah, mari buat kabar bahagia pernikahan Islami Anda lebih berkah dan praktis dengan undangan digital syar'i bersama ${biz}.\n\n` +
        `Fitur Islami:\n` +
        `✨ Kutipan Ayat Suci Al-Quran\n` +
        `🕌 Detail Waktu Akad & Walimah Rapi\n` +
        `🛡️ Fitur Proteksi Kerudung/Filter Tamu\n` +
        `🙏 Doa Restu Digital Terintegrasi`;
    } else if (tone === "Funny") {
      hLine = `🤪 Pengumuman Penting! Akhirnya Laku Juga! 😂`;
      mainBody = `Mantan kelabakan, masa jomblo resmi bubaran! Gak perlu pusing cetak kertas mahal-mahal, terus ujung-ujungnya dibuang. Mending pakai undangan digital kocak bin praktis dari ${biz}!\n\n` +
        `Tinggal share link, teman-teman langsung bisa RSVP. Dijamin gak bakal hilang di laci mereka!\n\n` +
        `Save the date gaes, mari makan-makan enak, salamin pengantin, dan bawa kado terbaik ya! ${pText}`;
    } else { // Viral / Default
      hLine = `🔥 VIRAL! Tren Undangan Digital Mewah Tapi Gak Bikin Dompet Sekarat! 👀`;
      mainBody = `Hari gini masih sibuk keliling anterin undangan fisik? Capek banget say! Biar hemat waktu, yuk beralih ke undangan website kekinian yang super viral dari ${biz}.\n\n` +
        `⚡ Desain estetik kekinian banget\n` +
        `⚡ Bisa kirim tanpa batasan kuota kapan saja\n` +
        `⚡ Integrasi navigasi Google Maps akurat\n` +
        `⚡ Kolom amplop digital / transfer gampang\n\n` +
        `Yuk, bikin pernikahanmu makin hits tanpa ribet! ${pText}`;
    }

    if (customNote) {
      mainBody += `\n\n💡 Catatan Khusus: ${customNote}`;
    }

    return {
      headline: hLine,
      captionText: mainBody,
      hashtags: ["#undandigital", "#undanganpernikahan", "#undanganwebsite", "#undanganviral", "#weddinginvitation", "#nikahpraktis", "#templateselling"],
      ctaText: cta,
      variations: [
        {
          type: "Soft Selling",
          text: `Menit-menit menuju hari bahagia rasanya campur aduk ya? Biar satu beban pikiran selesai, yuk percayakan digitalisasi undanganmu ke ${biz}. Lebih hemat, ramah lingkungan, dan terlihat sangat elegan di mata kolega.`
        },
        {
          type: "Hard Selling",
          text: `🚨 DISKON BESAR JASA UNDANGAN DIGITAL! 🚨 Amankan kuota pembuatan undangan eksklusif Anda di ${biz} hari ini juga. ${pText}. Hubungi sekarang karena kuota diskon terbatas!`
        },
        {
          type: "Story Hook",
          text: `Dulu sempat pusing mikirin sebaran undangan fisik yang gak merata dan ongkos kirim yang membengkak. Ternyata solusinya sesimpel pakai Undangan Website. Tamu tinggal klik, rute jalan langsung terarah ke Maps, dan mereka bisa langsung RSVP. Bener-bener penyelamat nikahan!`
        },
        {
          type: "WhatsApp Broadcast",
          text: `Assalamu'alaikum Wr. Wb. / Salam Sejahtera ✨\n\nKabar gembira untuk Kakak yang sedang mempersiapkan hari pernikahan! Buat undangan pernikahan digital berkelas hanya dalam 10 menit di ${biz}.\n\nPromo Spesial: ${pText}\nHubungi kami segera di: ${whatsappNumber}`
        }
      ]
    };
  }

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
