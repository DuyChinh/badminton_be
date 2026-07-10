const express = require('express');
const { calculateStandings, getAllStandings } = require('../services/standingService');

const router = express.Router();

// GET /api/standings - get all standings
router.get('/', async (req, res) => {
  try {
    const standings = await getAllStandings();
    res.json(standings);
  } catch (error) {
    console.error('Get standings error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// GET /api/standings/:group - get standings for specific group
router.get('/:group', async (req, res) => {
  try {
    const { group } = req.params;
    const validGroups = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    if (!validGroups.includes(group)) {
      return res.status(400).json({ message: 'Bảng không hợp lệ' });
    }
    const standings = await calculateStandings(group);
    res.json(standings);
  } catch (error) {
    console.error('Get group standings error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

module.exports = router;
