const express = require('express');
const tasksRouter = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/tasks', tasksRouter);

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Task Management API',
    endpoints: {
      'GET /tasks': 'Retrieve all tasks',
      'GET /tasks/:id': 'Retrieve a specific task by ID',
      'POST /tasks': 'Create a new task',
      'PUT /tasks/:id': 'Update a task by ID',
      'DELETE /tasks/:id': 'Delete a task by ID'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`API endpoints available at http://localhost:${PORT}/tasks`);
});

