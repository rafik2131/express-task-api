# Task Management API

A RESTful API for managing tasks built with Express.js and JSON file storage.

## Features

- Create, read, update, and delete tasks
- JSON file-based storage (tasks.json)
- Input validation
- Error handling
- RESTful API design

## Quick Start

```bash
# Install dependencies
npm install

# Start the server
npm start
```

Server runs on `http://localhost:3000`

## API Endpoints

**GET** `/tasks`  
Retrieve all tasks

**GET** `/tasks/:id`  
Retrieve a specific task by ID

**POST** `/tasks`  
Create a new task (requires: title, optional: description, status)

**PUT** `/tasks/:id`  
Update a task by ID

**DELETE** `/tasks/:id`  
Delete a task by ID

## Task Schema

```json
{
  "id": 1,
  "title": "Task title",
  "description": "Task description",
  "status": "pending",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## Validation Rules

- **title**: Required, must be a non-empty string
- **description**: Optional, must be a string if provided
- **status**: Optional, must be one of: `pending`, `in-progress`, `completed`

## Technologies

- Express.js
- JSON file storage

## Example Request

```bash
# Create a task
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Complete project","description":"Finish the task management API","status":"pending"}'
```
