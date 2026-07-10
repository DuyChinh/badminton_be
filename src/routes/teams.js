const express = require('express');
const Team = require('../models/Team');

const router = express.Router();

// GET /api/teams - get all teams, optional filter by category or group
router.get('/', async (req, res) => {
  try {
    const { category, group } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (group) filter.group = group;

    const teams = await Team.find(filter).sort({ group: 1, name: 1 });
    res.json(teams);
  } catch (error) {
    console.error('Get teams error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

module.exports = router;
