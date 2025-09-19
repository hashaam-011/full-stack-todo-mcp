const express = require('express');
const { mcpClient } = require('../mcp-client');
const auth = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const router = express.Router();

// Middleware to check if MCP server is available
const checkMCPAvailability = async (req, res, next) => {
  try {
    const isAvailable = await mcpClient.isAvailable();
    if (!isAvailable) {
      return res.status(503).json({ 
        message: 'AI features are currently unavailable. MCP server is not responding.',
        fallback: true 
      });
    }
    next();
  } catch (error) {
    console.error('MCP availability check failed:', error);
    return res.status(503).json({ 
      message: 'AI features are currently unavailable.',
      fallback: true 
    });
  }
};

// Get AI-powered task breakdown for a todo
router.post('/breakdown-todo', [
  auth,
  checkMCPAvailability,
  [
    body('title').notEmpty().withMessage('Todo title is required'),
    body('description').optional().isString(),
    body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
    body('estimatedHours').optional().isNumeric()
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, priority, estimatedHours } = req.body;
    
    // Call MCP server to break down the task
    const breakdown = await mcpClient.breakdownTask({
      task: `${title}${description ? `: ${description}` : ''}`,
      priority: priority || 'medium',
      estimatedHours: estimatedHours || 2
    });

    res.json({
      success: true,
      original: { title, description, priority, estimatedHours },
      breakdown: breakdown,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('AI breakdown error:', error);
    res.status(500).json({ 
      message: 'Failed to generate AI breakdown',
      error: error.message,
      fallback: true
    });
  }
});

// Create an AI-enhanced task
router.post('/create-ai-task', [
  auth,
  checkMCPAvailability,
  [
    body('title').notEmpty().withMessage('Task title is required'),
    body('description').optional().isString(),
    body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
    body('estimatedHours').optional().isNumeric(),
    body('assignee').optional().isString()
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, priority, estimatedHours, assignee } = req.body;
    
    // Create task in MCP server
    const aiTask = await mcpClient.createTask({
      title,
      description: description || '',
      priority: priority || 'medium',
      estimatedHours: estimatedHours || 1,
      assignee: assignee || req.user.userId
    });

    res.json({
      success: true,
      task: aiTask,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('AI task creation error:', error);
    res.status(500).json({ 
      message: 'Failed to create AI-enhanced task',
      error: error.message,
      fallback: true
    });
  }
});

// Get AI suggestions for existing todos
router.post('/suggest-improvements', [
  auth,
  checkMCPAvailability,
  [
    body('todos').isArray().withMessage('Todos must be an array'),
    body('projectTitle').optional().isString()
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { todos, projectTitle } = req.body;
    
    // Get AI suggestions based on existing todos
    const suggestions = await mcpClient.getAITodoSuggestions(todos);

    res.json({
      success: true,
      suggestions: suggestions,
      originalTodosCount: todos.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('AI suggestions error:', error);
    res.status(500).json({ 
      message: 'Failed to generate AI suggestions',
      error: error.message,
      fallback: true
    });
  }
});

// Create a comprehensive project plan from todos
router.post('/create-project-plan', [
  auth,
  checkMCPAvailability,
  [
    body('todos').isArray().withMessage('Todos must be an array'),
    body('projectTitle').notEmpty().withMessage('Project title is required')
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { todos, projectTitle } = req.body;
    
    // Create comprehensive project plan
    const plan = await mcpClient.createProjectPlan(todos, projectTitle);

    res.json({
      success: true,
      plan: plan,
      originalTodosCount: todos.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Project plan creation error:', error);
    res.status(500).json({ 
      message: 'Failed to create project plan',
      error: error.message,
      fallback: true
    });
  }
});

// Get all AI tasks from MCP server
router.get('/ai-tasks', [
  auth,
  checkMCPAvailability
], async (req, res) => {
  try {
    const tasks = await mcpClient.getTasks();

    res.json({
      success: true,
      tasks: tasks,
      count: Array.isArray(tasks) ? tasks.length : 0,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Get AI tasks error:', error);
    res.status(500).json({ 
      message: 'Failed to fetch AI tasks',
      error: error.message,
      fallback: true
    });
  }
});

// Health check for AI features
router.get('/health', async (req, res) => {
  try {
    const mcpHealth = await mcpClient.healthCheck();
    const tools = await mcpClient.getAvailableTools();

    res.json({
      success: true,
      mcp: {
        status: 'healthy',
        server: mcpHealth,
        tools: tools
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('AI health check error:', error);
    res.status(503).json({ 
      success: false,
      message: 'AI features are currently unavailable',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Generic tool calling endpoint (for advanced users)
router.post('/call-tool', [
  auth,
  checkMCPAvailability,
  [
    body('toolName').notEmpty().withMessage('Tool name is required'),
    body('arguments').optional().isObject()
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { toolName, arguments: toolArgs } = req.body;
    
    const result = await mcpClient.callTool(toolName, toolArgs || {});

    res.json({
      success: true,
      tool: toolName,
      result: result,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Tool call error:', error);
    res.status(500).json({ 
      message: `Failed to call tool: ${req.body.toolName}`,
      error: error.message,
      fallback: true
    });
  }
});

module.exports = router;