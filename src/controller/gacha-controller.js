const GachaHistory = require('../models/gachaHistory-model');
const Prize = require('../models/prize-model');

// Fungsi Utama: Gacha
exports.playGacha = async (req, res) => {
  try {
    const { userId, userName } = req.body;

    // 1. Cek Limit 5x Sehari
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const todayGachaCount = await GachaHistory.countDocuments({
      userId,
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    if (todayGachaCount >= 5) {
      return res.status(403).json({ error: "Limit gacha maksimal 5 kali sehari sudah tercapai!" });
    }

    // 2. Undian (Peluang 20% Menang)
    const isLucky = Math.random() < 0.20; 
    let prizeWon = null;

    if (isLucky) {
      const availablePrize = await Prize.findOne({ remainingQuota: { $gt: 0 } });
      if (availablePrize) {
        prizeWon = availablePrize._id;
        availablePrize.remainingQuota -= 1;
        await availablePrize.save();
      }
    }

    // 3. Catat History
    const newHistory = new GachaHistory({
      userId,
      userName,
      prizeWon,
      isWin: prizeWon !== null
    });
    await newHistory.save();

    // 4. Return Response
    if (prizeWon) {
      const prizeDetails = await Prize.findById(prizeWon);
      return res.status(200).json({ message: `Selamat! Kamu menang ${prizeDetails.name}` });
    } else {
      return res.status(200).json({ message: "Maaf, kamu belum beruntung kali ini (Zonk)." });
    }
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Bonus 1: Histori Gacha
exports.getUserHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const history = await GachaHistory.find({ userId }).populate('prizeWon', 'name');
    res.status(200).json({ data: history });
  } catch (error) {
    res.status(500).json({ error: "Error fetching history" });
  }
};

// Bonus 2: Sisa Kuota Hadiah
exports.getPrizeQuotas = async (req, res) => {
  try {
    const prizes = await Prize.find({}, 'name totalQuota remainingQuota');
    res.status(200).json({ data: prizes });
  } catch (error) {
    res.status(500).json({ error: "Error fetching prizes" });
  }
};

// Bonus 3: Daftar Pemenang Tersamar
const maskName = (name) => {
  if (name.length <= 2) return name;
  return name[0] + '*'.repeat(name.length - 2) + name[name.length - 1];
};

exports.getWinnersList = async (req, res) => {
  try {
    const winners = await GachaHistory.find({ isWin: true }).populate('prizeWon', 'name');
    const maskedWinners = winners.map(winner => ({
      maskedName: maskName(winner.userName),
      prize: winner.prizeWon.name,
      date: winner.createdAt
    }));
    res.status(200).json({ data: maskedWinners });
  } catch (error) {
    res.status(500).json({ error: "Error fetching winners" });
  }
};
