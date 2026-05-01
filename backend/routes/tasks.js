const express = require('express');
const { authenticateToken, requireAdmin } = require('../middlewares/auth');
const prisma = require('../lib/prisma');

const router = express.Router();

// Get tasks for dashboard
router.get('/', authenticateToken, async (req, res) => {
  try {
    let tasks;
    if (req.user.role === 'ADMIN') {
      tasks = await prisma.task.findMany({
        include: { project: { select: { name: true } }, assignee: { select: { name: true } } }
      });
    } else {
      tasks = await prisma.task.findMany({
        where: { assigneeId: req.user.id },
        include: { project: { select: { name: true } }, assignee: { select: { name: true } } }
      });
    }
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create task
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { title, description, projectId, assigneeId, dueDate } = req.body;
    const task = await prisma.task.create({
      data: {
        title,
        description,
        projectId,
        assigneeId,
        dueDate: dueDate ? new Date(dueDate) : null
      },
      include: { assignee: { select: { name: true } } }
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update task status
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    
    const task = await prisma.task.findUnique({ where: { id: req.params.id } });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    
    if (req.user.role !== 'ADMIN' && task.assigneeId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const updatedTask = await prisma.task.update({
      where: { id: req.params.id },
      data: { status }
    });
    
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
