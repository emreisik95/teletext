# 📺 TELEGÜN - Modern Teletext Deneyimi

<div align="center">

![Ana Sayfa](docs/screenshots/main.png)

**Nostaljik teletext formatında modern haber, eğitim ve eğlence platformu**

[![Next.js](https://img.shields.io/badge/Next.js-16.1-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![RSS](https://img.shields.io/badge/RSS-Canlı_Haberler-orange?logo=rss)](https://www.ntv.com.tr/)

</div>

---

## 🖥️ Ekran Görüntüleri

<table>
<tr>
<td width="50%">

### 📰 Canlı Haberler
![Haberler](docs/screenshots/news.png)
*RSS ile gerçek zamanlı haber akışı*

</td>
<td width="50%">

### 🎓 Eğitim Bölümü
![Eğitim](docs/screenshots/education.png)
*Sınavlar, burslar ve eğitim haberleri*

</td>
</tr>
<tr>
<td width="50%">

### ⚽ Spor Haberleri
![Spor](docs/screenshots/sports.png)
*Canlı skorlar ve spor haberleri*

</td>
<td width="50%">

### 🎵 Melodiler
![Melodiler](docs/screenshots/melodies.png)
*Zil sesleri ve nota gösterimi*

</td>
</tr>
</table>

---

## ✨ Özellikler

| Özellik | Açıklama |
|---------|----------|
| 📡 **Canlı RSS** | NTV, Sabah, CNN Türk'ten gerçek zamanlı haberler |
| 📱 **Dinamik Alt Sayfalar** | Her haber kendi sayfasında (410-419) |
| 🎨 **Teletext Grafikleri** | Retro pixel art ikonlar |
| 🎵 **Melodi Notasyonu** | Süre ve sus işaretleri (q, h, w, r) |
| ⚡ **5dk Önbellek** | RSS isteklerini optimize eder |
| 🔗 **Sayfa Navigasyonu** | Renkli FastText butonları |

---

## 🚀 Kurulum

```bash
# Depoyu klonla
git clone https://github.com/user/teletext.git
cd teletext

# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev
```

Tarayıcıda aç: **http://localhost:3000/100**

---

## 📑 Sayfa Rehberi

| Sayfa | İçerik |
|-------|--------|
| **100** | Ana sayfa / İndeks |
| **101-199** | Haberler (Güncel, Türkiye, Dünya, Ekonomi) |
| **300-359** | Spor (Futbol, Basketbol, Tenis, F1) |
| **400-499** | Eğitim (Sınavlar, Burslar, Haberler) |
| **700-710** | Melodiler ve Zil Sesleri |
| **800-899** | Nostalji |

### Eğitim Alt Sayfaları
- **405** → Haber listesi
- **410-419** → Bireysel haber detayları

---

## 🎵 Melodi Notasyonu

```
Nota Formatı: [Nota][Oktav][Süre]

Süre Kodları:
  q = Çeyrek nota ♩
  h = Yarım nota ♩♩  
  w = Tam nota 𝅝
  r = Sus (rest) 𝄽
  - = Uzatma (tie)

Örnek: E5h D5h r F#4q G#4q A4w
        ↑     ↑  ↑
        Mi5   Sus Fa#4
        yarım     çeyrek
```

---

## 🛠️ Teknolojiler

- **Framework:** Next.js 16 (App Router)
- **Dil:** TypeScript
- **RSS Parsing:** rss-parser
- **Stil:** Vanilla CSS + Teletext karakterleri

---

## 📁 Proje Yapısı

```
src/
├── app/
│   └── [page]/page.tsx    # Dinamik sayfa router
├── lib/
│   ├── pages/             # Sayfa jeneratörleri
│   │   ├── p100-index.ts
│   │   ├── p101-news.ts
│   │   ├── p300-sports.ts
│   │   ├── p400-education.ts
│   │   └── p700-melodies.ts
│   ├── rss/               # RSS servisi
│   │   ├── rss-config.ts
│   │   └── rss-service.ts
│   └── teletext/          # Renderer ve grafikler
└── types/
    └── teletext.ts
```

---

## 📄 Lisans

MIT © 2026

---

<div align="center">

**[⬆ Başa Dön](#-telegün---modern-teletext-deneyimi)**

*80'lerin nostaljisi, 2020'lerin teknolojisi*

</div>
