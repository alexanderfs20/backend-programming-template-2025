const bodyParser = require('body-parser');
const cors = require('cors');
const express = require('express');
const pinoHTTP = require('pino-http');

const config = require('./config');
const logger = require('./logger')('app');
const routes = require('../api/routes');
const { errorResponder, errorTypes } = require('./errors');

// 1. IMPORT ROUTES GACHA & MODEL PRIZE
const gachaRoutes = require('../routes/gacha-routes');
const Prize = require('../models/prize-model'); // Pastikan path ini benar (src/models/prize-model.js)

const app = express();

// --- LOGIC AUTO SEED (MENGGANTIKAN SEED.JS) ---
// Fungsi ini akan otomatis mengisi data hadiah ke Atlas jika kosong
const autoSeed = async () => {
  try {
    const count = await Prize.countDocuments();
    if (count === 0) {
      const prizesData = [
        { name: 'Emas 10 gram', totalQuota: 1, remainingQuota: 1 },
        { name: 'Smartphone X', totalQuota: 5, remainingQuota: 5 },
        { name: 'Smartwatch Y', totalQuota: 10, remainingQuota: 10 },
        { name: 'Voucher Rp100.000', totalQuota: 100, remainingQuota: 100 },
        { name: 'Pulsa Rp50.000', totalQuota: 500, remainingQuota: 500 }
      ];
      await Prize.insertMany(prizesData);
      console.log('>>> [AUTO-SEED] Berhasil memasukkan data hadiah ke MongoDB Atlas!');
    } else {
      console.log('>>> [AUTO-SEED] Data hadiah sudah ada, tidak perlu isi lagi.');
    }
  } catch (err) {
    console.error('>>> [AUTO-SEED ERROR] Gagal isi data:', err.message);
  }
};

// Jalankan autoSeed saat server mulai
autoSeed();
// ----------------------------------------------

app.enable('trust proxy');
app.use(cors());
app.use(require('method-override')());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(pinoHTTP({ logger }));

// API routes bawaan
app.use(`${config.api.prefix}`, routes());

// 2. DAFTARKAN ROUTES GACHA
app.use('/api/gacha', gachaRoutes);

// Handle 404 route
app.use((request, response, next) =>
  next(errorResponder(errorTypes.ROUTE_NOT_FOUND, 'Route not found'))
);

// Error loggers
app.use((error, request, response, next) => {
  const ctx = {
    code: error.code,
    status: error.status,
    description: error.description,
  };

  if (error.stack) {
    ctx.stack = error.stack;
  }

  logger.error(ctx, error.toString());
  return next(error);
});

// Send error response
app.use((error, request, response, next) =>
  response.status(error.status || 500).json({
    statusCode: error.status || 500,
    error: error.code || 'UNKNOWN_ERROR',
    description: error.description || 'Unknown error',
    message: error.message || 'An error has occurred',
  })
);

module.exports = app;