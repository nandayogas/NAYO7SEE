.# NAYO7SEE

Website 3D sci-fi satu halaman. File utama: `nayos7see.html`. Folder `assets/` berisi aset dari paket NAYO7SEE_Assets.

## Cara menjalankan

Buka lewat server lokal, bukan dengan double-click:

```
cd nayo7see
python3 -m http.server 8000
```

Lalu buka http://localhost:8000/nayos7see.html

Alasannya: Chrome memblokir `fetch()` dan tekstur WebGL dari `file://`, sehingga model GLB, HDR, dan tekstur tidak bisa dimuat. Jika dibuka lewat `file://`, halaman tetap berfungsi dengan scene procedural bawaan desain.

## Aset yang dipakai

| Aset | Dipakai di |
|---|---|
| `models/astronaut_eva.glb` | Scene 02 About, menggantikan astronaut procedural |
| `models/quantum_core_cube.glb` | Scene 03 Technology, di tengah lapisan holografik |
| `models/scifi_visor_helmet.glb` | Scene 06 Contact, melayang di sisi kanan |
| `textures/obsidian_cliff_2k_diffuse.jpg` + `_normal.jpg` | Platform Scene 01 Hero (PBR) |
| `textures/hologram_orbital_hud.png` | Bidang HUD di Scene 03 Technology |
| `environment/space_nebula_2k.hdr` | Environment map untuk pencahayaan PBR |
| `audio/nayo7see_cosmic_drone.ogg` | Ambient loop, diaktifkan lewat tombol suara |

Jika salah satu aset gagal dimuat, objek tersebut otomatis kembali ke versi procedural. Tidak ada error yang menghentikan halaman.

## Kontrol

- Menu atas dan rail kiri: pindah scene.
- Scroll atau tombol panah kanan bawah: lanjut scene berikutnya.
- Scene 01: klik kristal 7 untuk shockwave. Geser untuk memutar.
- Scene 03: arahkan kursor ke lapisan untuk menyorot lapisan dan menampilkan deskripsinya.
- Scene 04: geser deck untuk memutar, klik kartu untuk memperbesar, tombol FLIP BACK untuk detail.
- Scene 05: pilih mode Liquid, Plasma, atau Prism. Klik inti untuk memicu gelombang.
- Ikon suara di kanan atas: nyalakan atau matikan ambient.

## Yang masih perlu diisi

- Link sosial di footer (Discord, X, YouTube, GitHub) masih placeholder. Klik menampilkan notifikasi "LINK NOT SET". Ganti `href` dan hapus handler `preventDefault` di bagian `.socials a` jika link sudah tersedia.
- Form kontak hanya demo. Tidak ada pengiriman ke server. Hubungkan `#cform` ke endpoint sendiri (misalnya Formspree atau API sendiri) sebelum dipakai untuk menerima pesan.
- Nama proyek di deck (Orbital Atlas, Void Runner, dan seterusnya) adalah contoh. Ganti di array `PROJ`.

## Dependensi (CDN)

- GSAP 3.12.5 dan ScrollTrigger
- Lenis 1.0.42
- Three.js 0.160.0 (modul ES melalui importmap, termasuk GLTFLoader dan RGBELoader)
- Google Fonts: Chakra Petch, JetBrains Mono, Syncopate

Tanpa koneksi ke CDN, halaman tetap berjalan tanpa 3D: navigasi, deck, dan form tetap bekerja, dan latar CSS ditampilkan.








