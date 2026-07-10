const express = require('express');
const Match = require('../models/Match');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/matches - get all matches with filters
router.get('/', async (req, res) => {
  try {
    const { category, date, round, court, team } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (date) filter.date = date;
    if (round) filter.round = round;
    if (court) filter.court = parseInt(court);
    if (team) {
      filter.$or = [{ team1: team }, { team2: team }];
    }

    const matches = await Match.find(filter)
      .populate('team1', 'name players group')
      .populate('team2', 'name players group')
      .populate('winner', 'name')
      .sort({ date: 1, matchNumber: 1, court: 1 });

    res.json(matches);
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// GET /api/matches/:id - get single match
router.get('/:id', async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('team1', 'name players group')
      .populate('team2', 'name players group')
      .populate('winner', 'name');

    if (!match) return res.status(404).json({ message: 'Không tìm thấy trận đấu' });
    res.json(match);
  } catch (error) {
    console.error('Get match error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// PUT /api/matches/:id/score - update match score (requires auth)
router.put('/:id/score', auth, async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: 'Không tìm thấy trận đấu' });

    const { score1, score2, sets } = req.body;

    // For BO3 matches (knockout)
    if (match.round !== 'group' && sets && sets.length > 0) {
      match.sets = sets;
      // Count sets won
      let setsWon1 = 0, setsWon2 = 0;
      for (const set of sets) {
        if (set.score1 > set.score2) setsWon1++;
        else if (set.score2 > set.score1) setsWon2++;
      }
      match.score1 = setsWon1;
      match.score2 = setsWon2;

      if (setsWon1 >= 2 || setsWon2 >= 2) {
        match.isCompleted = true;
        match.winner = setsWon1 > setsWon2 ? match.team1 : match.team2;
      }
    } else {
      // Single set (group stage)
      if (score1 === null || score1 === undefined || score2 === null || score2 === undefined) {
        return res.status(400).json({ message: 'Vui lòng nhập tỉ số cho cả hai đội' });
      }

      match.score1 = parseInt(score1);
      match.score2 = parseInt(score2);
      match.isCompleted = true;
      match.winner = match.score1 > match.score2 ? match.team1 : match.team2;
    }

    await match.save();

    // Auto-update bracket when any semi is completed
    if (match.round === 'semi' && match.isCompleted) {
      const allSemis = await Match.find({ category: match.category, round: 'semi' })
        .sort({ matchNumber: 1 });
      const semiIndex = allSemis.findIndex(s => s._id.toString() === match._id.toString());
        
      if (semiIndex !== -1) {
        const winner = match.winner;
        const loser = match.team1.toString() === match.winner.toString() ? match.team2 : match.team1;

        // Update Final Match
        const finalMatch = await Match.findOne({ category: match.category, round: 'final' });
        if (finalMatch) {
          if (semiIndex === 0) finalMatch.team1 = winner;
          else finalMatch.team2 = winner;
          await finalMatch.save();
        }

        // Update Third Place Match
        const thirdMatch = await Match.findOne({ category: match.category, round: 'third_place' });
        if (thirdMatch) {
          if (semiIndex === 0) thirdMatch.team1 = loser;
          else thirdMatch.team2 = loser;
          await thirdMatch.save();
        }
      }
    }

    const updated = await Match.findById(match._id)
      .populate('team1', 'name players group')
      .populate('team2', 'name players group')
      .populate('winner', 'name');

    res.json(updated);
  } catch (error) {
    console.error('Update score error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// PUT /api/matches/:id/reset - reset match score (requires auth)
router.put('/:id/reset', auth, async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: 'Không tìm thấy trận đấu' });

    match.score1 = null;
    match.score2 = null;
    match.sets = [];
    match.isCompleted = false;
    match.winner = null;

    await match.save();

    // If resetting a semi-final, clear the corresponding team in final and third place
    if (match.round === 'semi') {
      const allSemis = await Match.find({ category: match.category, round: 'semi' })
        .sort({ matchNumber: 1 });
      const semiIndex = allSemis.findIndex(s => s._id.toString() === match._id.toString());

      if (semiIndex !== -1) {
        const finalMatch = await Match.findOne({ category: match.category, round: 'final' });
        if (finalMatch && !finalMatch.isCompleted) {
          if (semiIndex === 0) finalMatch.team1 = null;
          else finalMatch.team2 = null;
          await finalMatch.save();
        }
        
        const thirdMatch = await Match.findOne({ category: match.category, round: 'third_place' });
        if (thirdMatch && !thirdMatch.isCompleted) {
          if (semiIndex === 0) thirdMatch.team1 = null;
          else thirdMatch.team2 = null;
          await thirdMatch.save();
        }
      }
    }

    const updated = await Match.findById(match._id)
      .populate('team1', 'name players group')
      .populate('team2', 'name players group')
      .populate('winner', 'name');

    res.json(updated);
  } catch (error) {
    console.error('Reset score error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// PUT /api/matches/reset-all - reset all match scores (requires auth)
router.put('/reset-all', auth, async (req, res) => {
  try {
    await Match.updateMany({}, {
      $set: {
        score1: null,
        score2: null,
        sets: [],
        isCompleted: false,
        winner: null
      }
    });

    res.json({ message: 'Đã reset toàn bộ tỉ số' });
  } catch (error) {
    console.error('Reset all scores error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

module.exports = router;
