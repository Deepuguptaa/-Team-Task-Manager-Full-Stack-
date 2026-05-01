const express = require('express');
const { authenticateToken } = require('../middlewares/auth');
const prisma = require('../lib/prisma');

const router = express.Router();

// Get all users (useful for assigning tasks)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
