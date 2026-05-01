const express = require('express');
const { authenticateToken, requireAdmin } = require('../middlewares/auth');
const prisma = require('../lib/prisma');

const router = express.Router();

// Get all projects
router.get('/', authenticateToken, async (req, res) => {
  try {
    let projects;
    if (req.user.role === 'ADMIN') {
      projects = await prisma.project.findMany({
        include: { owner: { select: { name: true } }, _count: { select: { tasks: true } } }
      });
    } else {
      // Member sees projects they have tasks in
      const tasks = await prisma.task.findMany({
        where: { assigneeId: req.user.id },
        select: { projectId: true }
      });
      const projectIds = [...new Set(tasks.map(t => t.projectId))];
      projects = await prisma.project.findMany({
        where: { id: { in: projectIds } },
        include: { owner: { select: { name: true } }, _count: { select: { tasks: true } } }
      });
    }
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create project
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, description, status } = req.body;
    const project = await prisma.project.create({
      data: {
        name,
        description,
        status: status || 'ACTIVE',
        ownerId: req.user.id
      }
    });
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get project by ID with tasks
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: {
        tasks: {
          include: { assignee: { select: { id: true, name: true, email: true } } }
        }
      }
    });
    
    if (!project) return res.status(404).json({ error: 'Project not found' });
    
    // Authorization check
    if (req.user.role !== 'ADMIN') {
      const isAssigned = project.tasks.some(t => t.assigneeId === req.user.id);
      if (!isAssigned) return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update project status
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: { tasks: true }
    });
    
    if (!project) return res.status(404).json({ error: 'Project not found' });
    
    // Authorization check
    if (req.user.role !== 'ADMIN') {
      const isAssigned = project.tasks.some(t => t.assigneeId === req.user.id);
      if (!isAssigned) return res.status(403).json({ error: 'Access denied' });
    }
    
    const updatedProject = await prisma.project.update({
      where: { id: req.params.id },
      data: { status }
    });
    
    res.json(updatedProject);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
