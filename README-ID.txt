CHATGO WEB PUSH NOTIFICATION

Paket ini menambahkan notifikasi untuk:
- Pesan pribadi.
- Pesan grup.
- Orang yang menyukai status milik pengguna.

ISI PAKET
1. ChatGo-status-music-black-light.html
   Halaman aplikasi yang sudah diperbarui. Ganti file HTML lama dengan file ini.
2. sw.js
   Service worker untuk menerima push saat aplikasi berada di latar belakang atau ditutup.
3. functions/index.js
   Firebase Cloud Functions yang mengirim notifikasi ketika pesan dibuat atau status mendapat like.
4. functions/package.json dan firebase.json
   Konfigurasi untuk deploy Cloud Functions.

LANGKAH PEMASANGAN
1. Host aplikasi melalui HTTPS. Web Push tidak berjalan dari file HTML yang dibuka langsung (file://) atau situs HTTP biasa.
2. Letakkan sw.js di folder root website, satu tingkat dengan file HTML utama. URL-nya harus dapat dibuka sebagai https://domain-kamu/sw.js.
3. Ganti file HTML lama dengan ChatGo-status-music-black-light.html.
4. Pastikan Firebase Console > Project settings > Cloud Messaging > Web Push certificates memiliki VAPID key yang sama dengan nilai VAPID_KEY di HTML.
5. Instal Firebase CLI dan login ke akun Firebase yang memiliki akses ke project chatgo-f4a66.
6. Jalankan dari folder paket ini:
   firebase use chatgo-f4a66
   cd functions
   npm install
   cd ..
   firebase deploy --only functions
7. Buka ChatGo melalui browser yang mendukung Web Push. Login, buka Pengaturan, lalu tekan Aktifkan pada bagian Notifikasi HP dan izinkan notifikasi.
8. Uji dengan dua akun. Kirim pesan dari akun pertama ke akun kedua, lalu coba sukai status akun kedua.

CATATAN PENTING
- File sw.js wajib berada di root domain yang sama dengan aplikasi. Jangan letakkan di dalam folder functions.
- Izin notifikasi hanya diminta setelah pengguna menekan tombol Aktifkan.
- Notifikasi push sungguhan memerlukan Cloud Functions yang sudah di-deploy. Mengubah HTML saja tidak cukup karena server harus mengirim push ke perangkat penerima.
- Pastikan aturan Firestore mengizinkan pengguna memperbarui field fcmToken pada dokumen users miliknya sendiri.
- Implementasi ini menyimpan satu FCM token aktif per akun. Login/aktivasi dari perangkat lain dapat mengganti token perangkat sebelumnya.
- Klik notifikasi chat akan membuka percakapan bila aplikasi sudah terbuka. Jika tab belum terbuka, service worker membuka website.
