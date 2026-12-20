# Luti'O Farmstead (3D PWA)

Game berkebun 3D (Three.js) yang berjalan offline sebagai PWA di GitHub Pages: `https://engyourbae.github.io/LF/`

## Struktur
```
index.html          markup + meta tag SEO/OG
manifest.json       konfigurasi PWA
sw.js               service worker (network-first, offline fallback)
css/style.css       seluruh gaya UI
js/boot.js          pengaman awal (pesan error jelas, cek WebGL)
js/config.js        konstanta, state, simpan/muat
js/audio.js         suara: hujan, guntur, petir, burung, musik, dll
js/icons.js         ikon vektor SVG (pengganti emoji) + gambar bungkus pakan Bobi
js/ui.js            HUD, modal, rail lokasi, buff Pajangan, panen
js/engine.js        renderer, kamera, cahaya, tekstur, helper
js/crops.js         model 3D sayur/buah
js/world.js         tanah, pagar, pohon, kolam+ikan, rumah Bobi
js/plots.js         petak tanam + Panggung Pajangan 4 pilar
js/effects.js       partikel, awan, petir, hujan, kunang-kunang
js/creatures.js     Bobi dan hama
js/mutcloud.js      awan mutasi: terbang ke tanaman, petir sesuai warna tier, lalu pergi (cuaca cerah)
js/screen.js        landscape + layar penuh otomatis (fallback rotasi CSS)
js/game.js          interaksi, simulasi, game loop
vendor/three.min.js Three.js r160 (lokal, ada fallback CDN)
assets/             ikon, favicon, og-image, poster
```

## Deploy
Upload seluruh isi folder ke branch `main`, lalu Settings → Pages → Source: GitHub Actions
(workflow `.github/workflows/deploy.yml` yang sudah ada tetap dipakai). Pastikan folder
`js`, `css`, `vendor`, dan `assets` ikut terunggah.
