const mongoose = require('mongoose');

// Sesuaikan path ke file model Prize yang sudah kamu buat sebelumnya
const Prize = require('./src/models/prize-model'); 

// Data tabel dari soal Kuis
const prizesData = [
  { name: 'Emas 10 gram', totalQuota: 1, remainingQuota: 1 },
  { name: 'Smartphone X', totalQuota: 5, remainingQuota: 5 },
  { name: 'Smartwatch Y', totalQuota: 10, remainingQuota: 10 },
  { name: 'Voucher Rp100.000', totalQuota: 100, remainingQuota: 100 },
  { name: 'Pulsa Rp50.000', totalQuota: 500, remainingQuota: 500 }
];

// Ganti URL sesuai dengan settingan .env milikmu
// Di dalam seed.js
const DB_URL = 'mongodb+srv://alexfs:Babaw2005.@cluster0.mykgkqj.mongodb.net/demo-db?appName=Cluster0';
mongoose.connect(DB_URL)
  .then(async () => {
    console.log('Terhubung ke MongoDB. Mulai memasukkan data...');
    
    // Hapus data lama agar tidak dobel
    await Prize.deleteMany({}); 
    
    // Masukkan data baru dari tabel soal
    await Prize.insertMany(prizesData); 
    
    console.log('Mantap! Data tabel hadiah berhasil dimasukkan ke database.');
    process.exit(); // Matikan script setelah selesai
  })
  .catch((err) => {
    console.error('Gagal terhubung ke database:', err);
    process.exit(1);
  });