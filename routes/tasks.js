const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');

const TASKS_FILE = path.join(__dirname, '..', 'tasks.json');

// Helper function to read tasks from JSON file
async function readTasks() {
  try {
    const data = await fs.readFile(TASKS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      // File doesn't exist, return empty array
      return [];
    }
    throw error;
  }
}

// Helper function to write tasks to JSON file
async function writeTasks(tasks) {
  try {
    await fs.writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf8');
  } catch (error) {
    throw error;
  }
}

// Validation middleware for task creation
function validateTask(req, res, next) {
  const { title, description, status } = req.body;
  
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ 
      error: 'Title is required and must be a non-empty string' 
    });
  }
  
  if (description && typeof description !== 'string') {
    return res.status(400).json({ 
      error: 'Description must be a string' 
    });
  }
  
  if (status && !['pending', 'in-progress', 'completed'].includes(status)) {
    return res.status(400).json({ 
      error: 'Status must be one of: pending, in-progress, completed' 
    });
  }
  
  next();
}

// GET /tasks - Retrieve all tasks
router.get('/', async (req, res) => {
  try {
    const tasks = await readTasks();
    res.json(tasks);
  } catch (error) {
    console.error('Error reading tasks:', error);
    res.status(500).json({ error: 'Failed to retrieve tasks' });
  }
});

// GET /tasks/:id - Retrieve a specific task by ID
router.get('/:id', async (req, res) => {
  try {
    const tasks = await readTasks();
    const taskId = parseInt(req.params.id);
    
    if (isNaN(taskId)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }
    
    const task = tasks.find(t => t.id === taskId);
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    res.json(task);
  } catch (error) {
    console.error('Error reading task:', error);
    res.status(500).json({ error: 'Failed to retrieve task' });
  }
});

// POST /tasks - Create a new task
router.post('/', validateTask, async (req, res) => {
  try {
    const tasks = await readTasks();
    const { title, description, status } = req.body;
    
    // Find the highest ID and increment
    const maxId = tasks.length > 0 
      ? Math.max(...tasks.map(t => t.id || 0))
      : 0;
    
    const newTask = {
      id: maxId + 1,
      title: title.trim(),
      description: description ? description.trim() : '',
      status: status || 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    await writeTasks(tasks);
    
    res.status(201).json(newTask);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// PUT /tasks/:id - Update a task by ID
router.put('/:id', validateTask, async (req, res) => {
  try {
    const tasks = await readTasks();
    const taskId = parseInt(req.params.id);
    
    if (isNaN(taskId)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }
    
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    const { title, description, status } = req.body;
    
    // Update task fields
    tasks[taskIndex] = {
      ...tasks[taskIndex],
      title: title.trim(),
      description: description ? description.trim() : tasks[taskIndex].description || '',
      status: status || tasks[taskIndex].status || 'pending',
      updatedAt: new Date().toISOString()
    };
    
    await writeTasks(tasks);
    
    res.json(tasks[taskIndex]);
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// DELETE /tasks/:id - Delete a task by ID
router.delete('/:id', async (req, res) => {
  try {
    const tasks = await readTasks();
    const taskId = parseInt(req.params.id);
    
    if (isNaN(taskId)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }
    
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    const deletedTask = tasks.splice(taskIndex, 1)[0];
    await writeTasks(tasks);
    
    res.json({ message: 'Task deleted successfully', task: deletedTask });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

module.exports = router;

