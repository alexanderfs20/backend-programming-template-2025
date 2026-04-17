const express = require('express');
const router = express.Router();

const gachaController = require('../controller/gacha-controller');

// Endpoint Utama
router.post('/play', gachaController.playGacha);

// Endpoint Bonus
router.get('/history/:userId', gachaController.getUserHistory);
router.get('/prizes/quota', gachaController.getPrizeQuotas);
router.get('/prizes/winners', gachaController.getWinnersList);

module.exports = router;
