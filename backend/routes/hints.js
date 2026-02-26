const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const hintService = require('../utils/hintService');

/**
 * POST /api/hints/generate
 * Generate an intelligent hint for a SQL assignment
 */
router.post('/generate', async (req, res) => {
  try {
    const { assignmentId, userQuery, attemptCount = 1 } = req.body;

    if (!assignmentId) {
      return res.status(400).json({
        success: false,
        error: 'Assignment ID is required'
      });
    }

    // Fetch assignment details
    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }

    // Format table schema for context
    const tableSchema = assignment.tables
      .map(table => `${table.name}:\n${table.schema}`)
      .join('\n\n');

    // Generate hint using LLM
    const hint = await hintService.generateHint({
      question: assignment.question,
      userQuery: userQuery || '',
      tableSchema,
      attemptCount
    });

    res.json({
      success: true,
      data: {
        hint,
        attemptCount
      }
    });

  } catch (error) {
    console.error('Error generating hint:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate hint. Please try again.'
    });
  }
});

/**
 * POST /api/hints/explain-error
 * Get user-friendly explanation for SQL errors
 */
router.post('/explain-error', (req, res) => {
  try {
    const { error } = req.body;

    if (!error) {
      return res.status(400).json({
        success: false,
        error: 'Error message is required'
      });
    }

    const explanation = hintService.explainError(error);

    res.json({
      success: true,
      data: {
        explanation
      }
    });

  } catch (error) {
    console.error('Error explaining error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to explain error'
    });
  }
});

module.exports = router;
