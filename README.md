# 📺 TELEGÜN - Tarayıcıda Gerçek Teletext

<div align="center">

![Ana Sayfa](docs/screenshots/main.jpg)

**Canlı haber, hava durumu ve spor sonuçları; 90'ların teletext ekranında**

[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Lisans: MIT](https://img.shields.io/badge/Lisans-MIT-green)](LICENSE)

</div>

---

## 🖥️ Ekran Görüntüleri

| 📰 Canlı haberler (101) | ⛅ Hava durumu (180) |
|---|---|
| ![Haberler](docs/screenshots/news.jpg) | ![Hava durumu](docs/screenshots/weather.jpg) |
| ⚽ **Puan durumu (310)** | 🎵 **Melodiler (701)** |
| ![Spor](docs/screenshots/sports.jpg) | ![Melodiler](docs/screenshots/melodies.jpg) |
| 🎓 **Eğitim (400)** | 🎓 **Eğitim haberleri (405)** |
| ![Eğitim](docs/screenshots/education.jpg) | ![Eğitim haberleri](docs/screenshots/education-news.jpg) |

---

## ✨ Özellikler

- **Gerçek teletext düzeni:** 40 sütun, 25 satır, 8 renk. Her renk değişimi, gerçek çözücülerdeki gibi bir karakterlik yer kaplar.
- **SAA5050 tarzı yazı:** 5x9 noktalı harfler çapraz yuvarlamayla 12x20'ye büyütülür. Türkçe harflerin hepsi var.
- **Mozaik grafikler:** 2x3 bloklarla çizilen başlıklar ve Türkiye haritası, çift yükseklikte ve yanıp sönen yazılar.
- **CRT efekti:** tarama çizgileri, fosfor parlaması ve izi, hafif kavisli cam, kenarlarda renk kayması. WebGL ile çizilir, kapatılabilir.
- **Yayın döngüsü:** sayfa numarasını tuşlayınca sayaç döner ve sayfa sırası gelince açılır.
- **Canlı veri:** haberler, hava durumu, puan durumları, fikstür ve skorlar sunucuda alınır. Kaynağa ulaşılamazsa sayfa bunu söyler, uydurma içerik göstermez.
- **Kumanda:** telefonda ekranın altında, bilgisayarda klavyede.

---

## 🚀 Kurulum

Node.js 22.12 veya üstü gerekir. API anahtarı gerekmez.

```bash
git clone https://github.com/emreisik95/teletext.git
cd teletext
npm install
npm run dev
```

Tarayıcıda aç: **http://localhost:3000**

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` ve `npm start` | Yayın sürümü |
| `npm test` | Testler |
| `npm run lint` | Kod denetimi |

---

## ⌨️ Tuşlar

| Tuş | İşlev |
|---|---|
| `0`-`9` | Üç haneli sayfa numarası |
| `←` `→` | Önceki / sonraki alt sayfa |
| `↑` `↓` | Sonraki / önceki sayfa |
| `K` `Y` `S` `M` | Kırmızı, yeşil, sarı, mavi tuş |
| `Boşluk` | Alt sayfayı beklet / devam ettir |
| `Esc` | Aramadan vazgeç |
| `C` | CRT efekti: tam, çizgi, kapalı |

---

## 📑 Sayfa Rehberi

| Sayfa | İçerik |
|---|---|
| **100** | Ana sayfa |
| **101, 102** | Gündem, Türkiye (haberler: 131-139, 141-149) |
| **110, 120** | Dünya, Ekonomi (haberler: 111-119, 121-129) |
| **150, 160** | Teknoloji, Yaşam (haberler: 151-159, 161-169) |
| **180-182** | Hava: Türkiye, 5 günlük, dünya |
| **300, 301** | Spor dizini, spor haberleri (302-309) |
| **310-312, 315** | Süper Lig puan durumu, fikstür, canlı skorlar, Premier Lig |
| **330, 331, 340, 350, 351** | NBA, tenis, Formula 1 |
| **360** | Kültür ve sanat (haberler: 361-369) |
| **400-403, 406** | Eğitim: sınavlar, yabancı dil, online eğitim, burslar |
| **405** | Eğitim haberleri (haberler: 410-418) |
| **700-710** | Çalınabilen zil sesleri |
| **800-805** | Nostalji ve mozaik test kartı |
| **899** | Kullanım |

---

## 🎵 Melodi Notasyonu

Biçim: `[Nota][#][Oktav][Süre][-]`

| Kod | Anlamı |
|---|---|
| `w` | Birlik, 4 vuruş |
| `h` | İkilik, 2 vuruş |
| `q` | Dörtlük, 1 vuruş (süre yazılmazsa bu geçerlidir) |
| `e` | Sekizlik, 1/2 vuruş |
| `s` | Onaltılık, 1/4 vuruş |
| `r` | Sus; süre alabilir (`re`, `rs`) |
| `-` | Notayı yarısı kadar uzatır |

Örnek: `E5h D5h r F#4q G#4q A4w`

---

## 📡 Veri Kaynakları

| Veri | Kaynak | Yenilenme |
|---|---|---|
| Haberler | NTV, TRT Haber, CNN Türk ve Sabah RSS akışları | 5 dakika |
| Hava durumu | [Open-Meteo](https://open-meteo.com/) (CC BY 4.0) | 30 dakika |
| Spor | ESPN'in herkese açık JSON adresleri | 1-60 dakika |

ESPN adresleri resmî olarak belgelenmemiştir ve haber verilmeden değişebilir. Böyle bir durumda spor sayfaları "veri alınamıyor" ekranını gösterir, sitenin geri kalanı çalışmaya devam eder.

---

## 📁 Proje Yapısı

```
src/
├── app/
│   ├── [page]/page.tsx        # Sayfa adresi: /100, /101...
│   └── api/pages/[page]/      # Sayfa geçişlerinde kullanılan JSON
├── components/                # Televizyon, ekran ve kumanda
├── lib/
│   ├── audio/                 # Melodi notasyonu ve çalar
│   ├── crt/                   # WebGL tüp ekran
│   ├── data/                  # RSS, hava durumu ve spor verisi
│   ├── pages/                 # Sayfaların içeriği ve numaraları
│   └── teletext/              # Karakter üreteci ve sayfa kurucu
└── types/teletext.ts
tests/
```

Yeni sayfa eklemek için içeriği `lib/pages/` altında `SubpageBuilder` ile kurun ve numarasını `lib/pages/directory.ts` dosyasına ekleyin. Testler her sayfanın 40x25 ekrana sığdığını denetler.

---

## 📄 Lisans

[MIT](LICENSE) © 2026
