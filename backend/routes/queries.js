const express = require("express");
const router = express.Router();
const { pgPool } = require("../db");
const queryValidator = require("../utils/queryValidator");

/**
 * POST /api/queries/execute
 * Execute a SQL query against the sandbox database
 */
router.post("/execute", async (req, res) => {
  const { query, assignmentId } = req.body;

  if (!query) {
    return res.status(400).json({
      success: false,
      error: "Query is required",
    });
  }

  // Validate query
  const validation = queryValidator.validate(query);

  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      error: validation.error,
      type: "validation_error",
    });
  }

  // Sanitize query
  const sanitizedQuery = queryValidator.sanitize(query);

  try {
    const startTime = Date.now();

    // Execute query with timeout
    const result = await pgPool.query({
      text: sanitizedQuery,
      rowMode: "array",
    });

    const executionTime = Date.now() - startTime;

    // Get column names
    const columns = result.fields.map((field) => field.name);

    res.json({
      success: true,
      data: {
        columns,
        rows: result.rows,
        rowCount: result.rowCount,
        executionTime: `${executionTime}ms`,
      },
    });
  } catch (error) {
    console.error("Query execution error:", error);

    // Provide user-friendly error messages
    let errorMessage = error.message;
    let errorType = "execution_error";

    if (error.code === "42P01") {
      errorMessage = "Table does not exist. Check your table names.";
      errorType = "table_not_found";
    } else if (error.code === "42703") {
      errorMessage = "Column does not exist. Check your column names.";
      errorType = "column_not_found";
    } else if (error.code === "42601") {
      errorMessage = "Syntax error in SQL query. Check your SQL syntax.";
      errorType = "syntax_error";
    }

    res.status(400).json({
      success: false,
      error: errorMessage,
      type: errorType,
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

/**
 * POST /api/queries/validate
 * Validate a SQL query without executing it
 */
router.post("/validate", (req, res) => {
  const { query } = req.body;

  if (!query) {
    return res.status(400).json({
      success: false,
      error: "Query is required",
    });
  }

  const validation = queryValidator.validate(query);

  res.json({
    success: validation.isValid,
    error: validation.error,
    sanitized: validation.isValid ? queryValidator.sanitize(query) : null,
  });
});

module.exports = router;
