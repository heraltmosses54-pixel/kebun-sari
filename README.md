[![Make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/heraltmosses54-pixel/kebun-sari/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/heraltmosses54-pixel/kebun-sari/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

# KEBUN SARI — 5 crops · 6 seasons · 365 days · monthly market days · pests, weeds & weather

Grow kangkung, bayam, tomat, cabai and terong across a full year behind the
family shop: **5 tanaman · 6 musim · 365 hari · 12 Hari Pasar · target 10.000 koin**.
One rule, learned in ten seconds: **tanam, siram, panen, jual** — but the
season decides what pays, the market decides when, and ulat and gulma decide
whether your crop survives the night.

## How to play
Open `game/index.html` in a desktop browser, or serve the folder
(`node serve.ts`, then http://localhost:8080). No network, no build step —
the game is plain static files under `game/`.

- **Klik benih** di Beli Bibit / Tas → benih di tangan → **klik bedeng** untuk menanam (PC: drag juga bisa; 1–5 pegang benih)
- **🚿 Siram (W)** — tiap hari; tanah kering membuat tanaman layu
- **🌙 Panen (C)** — celurit, saat tanaman MATANG; hasil masuk Tas
- **⚔️ Sabit (S)** — potong gulma saja · **✋ Tangan (U)** — usir ulat saja · **🍂 Kompos (K)** — sembuhkan tanaman sakit
- **🌙 Akhiri hari** — atau ⏩ +3/+6/+8 hari (berhenti otomatis kalau ada peringatan)
- **Esc** batal / tutup popup

## The game
- **365 hari, kalender asli** — 12 bulan, 6 musim dua bulanan (Hujan, Kemarau, Panen, Semi, Hujan, Kemarau). Satu bulan tidak pernah berisi dua musim.
- **Bonus musim terkunci saat menanam** — Tomat +30% di Hujan, Cabai & Terong +40% di Kemarau, Kangkung +40% di Panen, Bayam +30% di Semi.
- **Hari Pasar tanggal 12–15 tiap bulan** — semua harga ×1,5, ditambah goyangan harian 0,8–1,3×. Rencananya: panen tepat sebelum pasar buka.
- **Tanah yang membawa beban antar hari** — kelembapan tiap bedeng turun tiap malam (−10, −20 di Kemarau); hujan mengisi ulang. Tanaman kering layu; membersihkannya dapat +1 Kompos.
- **Ulat (28% per hari)** — makan seluruh tanaman kalau dibiarkan sampai hari berakhir; hanya Tangan yang mengusirnya. **Gulma (15%, 30% di Panen)** — kalau tidak dipotong, tanaman SAKIT dan mati dalam 2 hari; hanya Kompos yang menyembuhkan.
- **Tas max 10 per tanaman** — panen masuk tas dulu, jual dari tas. Benih mulai dari NOL; mulai dengan 40 koin dan beli benihmu sendiri. Tomat terbuka di 200 koin, Cabai 500, Terong 800.
- **Cuaca bertahan dari kemarin** — 15% peluang berubah tiap hari; efek hujan/matahari mengikuti cuaca hari itu, bukan musimnya.
- **Suara WebAudio** — pad lembut + hujan/angin mengikuti cuaca; mulai dari ketukan pertama, tombol 🔊 mematikan.

## Structure
Source split by job, one job per file: `crops/`, `beds/`, `pests/`, `market/`, `seasons/` (calendar + weather), `render/` (garden, plants, FX, cursor), `ui/` (topbar, shop, bag, calendar, popups, feedback), `audio/`, `shots/`.
