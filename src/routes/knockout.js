const express = require('express');
const Match = require('../models/Match');
const auth = require('../middleware/auth');
const { generateKnockout } = require('../services/standingService');

const router = express.Router();

// GET /api/knockout/:category - get knockout bracket for a category
router.get('/:category', async (req, res) => {
  try {
    const { category } = req.params;
    if (!['A', 'B', 'C'].includes(category)) {
      return res.status(400).json({ message: 'Nội dung không hợp lệ' });
    }

    // Check if knockout matches already exist
    const existingMatches = await Match.find({
      category,
      round: { $in: ['semi', 'final', 'third_place'] },
    })
      .populate('team1', 'name players group')
      .populate('team2', 'name players group')
      .populate('winner', 'name')
      .sort({ round: 1, matchNumber: 1 });

    if (existingMatches.length > 0) {
      const semis = existingMatches.filter(m => m.round === 'semi');
      const final = existingMatches.find(m => m.round === 'final');
      const thirdPlace = existingMatches.find(m => m.round === 'third_place');

      return res.json({
        generated: true,
        semis,
        final: final || null,
        thirdPlace: thirdPlace || null,
      });
    }

    // Generate knockout bracket from standings
    const bracket = await generateKnockout(category);
    res.json({ generated: false, bracket });
  } catch (error) {
    console.error('Get knockout error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// POST /api/knockout/:category/generate - create knockout matches from standings
router.post('/:category/generate', auth, async (req, res) => {
  try {
    const { category } = req.params;
    if (!['A', 'B', 'C'].includes(category)) {
      return res.status(400).json({ message: 'Nội dung không hợp lệ' });
    }

    // Remove existing knockout matches for this category
    await Match.deleteMany({
      category,
      round: { $in: ['semi', 'final', 'third_place'] },
    });

    const bracket = await generateKnockout(category);
    if (bracket.message) {
      return res.status(400).json(bracket);
    }

    // Get the max match number
    const lastMatch = await Match.findOne().sort({ matchNumber: -1 });
    let matchNum = (lastMatch?.matchNumber || 100) + 1;

    // Create semi-final matches
    const semi1 = await Match.create({
      matchNumber: matchNum++,
      date: '12/07',
      time: '9:30',
      court: 1,
      category,
      round: 'semi',
      team1: bracket.semi1.team1._id,
      team2: bracket.semi1.team2._id,
    });

    const semi2 = await Match.create({
      matchNumber: matchNum++,
      date: '12/07',
      time: '9:30',
      court: 2,
      category,
      round: 'semi',
      team1: bracket.semi2.team1._id,
      team2: bracket.semi2.team2._id,
    });

    // Create final match (placeholder - teams TBD)
    const finalMatch = await Match.create({
      matchNumber: matchNum++,
      date: '12/07',
      time: '10:30',
      court: 1,
      category,
      round: 'final',
    });

    // Create third place match (placeholder)
    const thirdPlace = await Match.create({
      matchNumber: matchNum++,
      date: '12/07',
      time: '10:30',
      court: 2,
      category,
      round: 'third_place',
    });

    // Populate and return
    const allKnockout = await Match.find({
      category,
      round: { $in: ['semi', 'final', 'third_place'] },
    })
      .populate('team1', 'name players group')
      .populate('team2', 'name players group')
      .populate('winner', 'name')
      .sort({ round: 1, matchNumber: 1 });

    res.json({
      generated: true,
      semis: allKnockout.filter(m => m.round === 'semi'),
      final: allKnockout.find(m => m.round === 'final'),
      thirdPlace: allKnockout.find(m => m.round === 'third_place'),
    });
  } catch (error) {
    console.error('Generate knockout error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// PUT /api/knockout/update-bracket - update final/3rd place teams after semi results
router.put('/update-bracket/:category', auth, async (req, res) => {
  try {
    const { category } = req.params;

    const semis = await Match.find({ category, round: 'semi', isCompleted: true })
      .sort({ matchNumber: 1 });

    if (semis.length < 2) {
      return res.status(400).json({ message: 'Chưa hoàn thành cả 2 trận bán kết' });
    }

    // Winners go to final
    const finalMatch = await Match.findOne({ category, round: 'final' });
    if (finalMatch) {
      finalMatch.team1 = semis[0].winner;
      finalMatch.team2 = semis[1].winner;
      finalMatch.score1 = null;
      finalMatch.score2 = null;
      finalMatch.sets = [];
      finalMatch.isCompleted = false;
      finalMatch.winner = null;
      await finalMatch.save();
    }

    // Losers go to third place
    const thirdPlace = await Match.findOne({ category, round: 'third_place' });
    if (thirdPlace) {
      const loser1 = semis[0].winner.toString() === semis[0].team1.toString()
        ? semis[0].team2 : semis[0].team1;
      const loser2 = semis[1].winner.toString() === semis[1].team1.toString()
        ? semis[1].team2 : semis[1].team1;

      thirdPlace.team1 = loser1;
      thirdPlace.team2 = loser2;
      thirdPlace.score1 = null;
      thirdPlace.score2 = null;
      thirdPlace.sets = [];
      thirdPlace.isCompleted = false;
      thirdPlace.winner = null;
      await thirdPlace.save();
    }

    // Return updated bracket
    const allKnockout = await Match.find({
      category,
      round: { $in: ['semi', 'final', 'third_place'] },
    })
      .populate('team1', 'name players group')
      .populate('team2', 'name players group')
      .populate('winner', 'name')
      .sort({ round: 1, matchNumber: 1 });

    res.json({
      generated: true,
      semis: allKnockout.filter(m => m.round === 'semi'),
      final: allKnockout.find(m => m.round === 'final'),
      thirdPlace: allKnockout.find(m => m.round === 'third_place'),
    });
  } catch (error) {
    console.error('Update bracket error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// DELETE /api/knockout/:category/reset - delete knockout bracket
router.delete('/:category/reset', auth, async (req, res) => {
  try {
    const { category } = req.params;
    await Match.deleteMany({
      category,
      round: { $in: ['semi', 'final', 'third_place'] },
    });
    res.json({ message: 'Đã reset sơ đồ thi đấu' });
  } catch (error) {
    console.error('Reset bracket error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

module.exports = router;
