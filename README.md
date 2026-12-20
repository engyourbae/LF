# Luti'O Farmstead (3D PWA)

Game berkebun 3D (Three.js) yang berjalan offline sebagai PWA di GitHub Pages: `https://engyourbae.github.io/LF/`

## Struktur
```
index.html          markup + meta tag SEO/OG
manifest.json       konfigurasi PWA
sw.js               service worker (network-first, offline fallback)
css/style.css       seluruh gaya UI
css/extras.css      gaya tambahan: misi, pencapaian Bobi, grade benih, mutasi Prismatic
css/shop.css        gaya tambahan: Shop, stok benih, notifikasi tunggal
js/boot.js          pengaman awal (pesan error jelas, cek WebGL)
js/config.js        konstanta, state, simpan/muat
js/audio.js         suara: hujan, guntur, petir, burung, musik, dll
js/icons.js         ikon vektor SVG (pengganti emoji) + gambar bungkus pakan Bobi
js/ui.js            HUD, modal, rail lokasi, buff Pajangan, panen
js/engine.js        renderer, kamera, cahaya, tekstur, helper
js/crops.js         model 3D sayur/buah
js/crops2.js        model 3D 11 benih baru + material mutasi Prismatic
js/world.js         tanah, pagar, pohon, kolam+ikan, rumah Bobi
js/plots.js         petak tanam + Panggung Pajangan 4 pilar
js/effects.js       partikel, awan, petir, hujan, kunang-kunang
js/creatures.js     Bobi dan hama
js/mutcloud.js      awan mutasi: terbang ke tanaman, petir sesuai warna tier, lalu pergi (cuaca cerah)
js/screen.js        landscape + layar penuh otomatis (fallback rotasi CSS)
js/game.js          interaksi, simulasi, game loop
js/ext.js           penyimpanan & penghitung tambahan (kunci simpan terpisah)
js/grades.js        grade benih (Misi/Rahasia/Legend/Mythic/Dewa), undian benih
js/missions.js      daftar misi + menu Misi
js/bobiup.js        pencapaian Bobi: 4 kemampuan, maks level 10
js/shop.js          notifikasi tunggal, singkatan koin (k/jt/M), stok benih, Shop benih
vendor/three.min.js Three.js r160 (lokal, ada fallback CDN)
assets/             ikon, favicon, og-image, poster
```

## Deploy
Upload seluruh isi folder ke branch `main`, lalu Settings → Pages → Source: GitHub Actions
(workflow `.github/workflows/deploy.yml` yang sudah ada tetap dipakai). Pastikan folder
`js`, `css`, `vendor`, dan `assets` ikut terunggah.
