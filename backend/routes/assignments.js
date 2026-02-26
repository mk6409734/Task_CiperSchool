const express = require("express");
const router = express.Router();
const Assignment = require("../models/Assignment");
const { pgPool } = require("../db");

/**
 * GET /api/assignments
 * Get all assignments
 */
router.get("/", async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .select("title description difficulty tags createdAt")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: assignments.length,
      data: assignments,
    });
  } catch (error) {
    console.error("Error fetching assignments:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch assignments",
    });
  }
});

/**
 * GET /api/assignments/:id
 * Get a specific assignment with its sample data
 */
router.get("/:id", async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: "Assignment not found",
      });
    }

    // Fetch sample data from PostgreSQL for this assignment's tables
    const sampleData = {};

    for (const table of assignment.tables) {
      try {
        const query = `SELECT * FROM ${table.name} LIMIT 10`;
        const result = await pgPool.query(query);
        sampleData[table.name] = result.rows;
      } catch (error) {
        console.error(`Error fetching data from ${table.name}:`, error);
        sampleData[table.name] = [];
      }
    }

    res.json({
      success: true,
      data: {
        ...assignment.toObject(),
        sampleData,
      },
    });
  } catch (error) {
    console.error("Error fetching assignment:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch assignment",
    });
  }
});

/**
 * GET /api/assignments/:id/schema
 * Get table schemas for an assignment
 */
router.get("/:id/schema", async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: "Assignment not found",
      });
    }

    const schemas = {};

    for (const table of assignment.tables) {
      try {
        const query = `
          SELECT column_name, data_type, character_maximum_length, is_nullable
          FROM information_schema.columns
          WHERE table_name = $1
          ORDER BY ordinal_position;
        `;
        const result = await pgPool.query(query, [table.name]);
        schemas[table.name] = result.rows;
      } catch (error) {
        console.error(`Error fetching schema for ${table.name}:`, error);
        schemas[table.name] = [];
      }
    }

    res.json({
      success: true,
      data: schemas,
    });
  } catch (error) {
    console.error("Error fetching schemas:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch table schemas",
    });
  }
});

module.exports = router;
