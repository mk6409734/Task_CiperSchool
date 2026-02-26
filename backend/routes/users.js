const express = require('express');
const router = express.Router();
const User = require('../models/User');

/**
 * POST /api/users/save-attempt
 * Save a user's query attempt (optional feature)
 */
router.post('/save-attempt', async (req, res) => {
  try {
    const { userId, assignmentId, query, result, isCorrect } = req.body;

    if (!userId || !assignmentId || !query) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    // Find user and add attempt
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    user.attempts.push({
      assignmentId,
      query,
      result: JSON.stringify(result),
      isCorrect,
      timestamp: new Date()
    });

    await user.save();

    res.json({
      success: true,
      message: 'Attempt saved successfully'
    });

  } catch (error) {
    console.error('Error saving attempt:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save attempt'
    });
  }
});

/**
 * GET /api/users/:userId/attempts/:assignmentId
 * Get user's previous attempts for an assignment
 */
router.get('/:userId/attempts/:assignmentId', async (req, res) => {
  try {
    const { userId, assignmentId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const attempts = user.attempts
      .filter(attempt => attempt.assignmentId.toString() === assignmentId)
      .sort((a, b) => b.timestamp - a.timestamp);

    res.json({
      success: true,
      data: attempts
    });

  } catch (error) {
    console.error('Error fetching attempts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch attempts'
    });
  }
});

module.exports = router;
