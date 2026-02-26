/**
 * Query Sanitization and Validation Utility
 * Ensures SQL queries are safe to execute
 */

class QueryValidator {
  constructor() {
    // Dangerous SQL commands that should be blocked
    this.dangerousKeywords = [
      'DROP',
      'DELETE',
      'TRUNCATE',
      'ALTER',
      'CREATE',
      'INSERT',
      'UPDATE',
      'GRANT',
      'REVOKE',
      'EXEC',
      'EXECUTE',
      'CALL'
    ];
    
    // Allowed SQL commands for read-only operations
    this.allowedKeywords = [
      'SELECT',
      'WITH',
      'FROM',
      'WHERE',
      'JOIN',
      'INNER',
      'LEFT',
      'RIGHT',
      'OUTER',
      'ON',
      'GROUP',
      'HAVING',
      'ORDER',
      'LIMIT',
      'OFFSET',
      'AS',
      'DISTINCT',
      'UNION',
      'INTERSECT',
      'EXCEPT'
    ];
  }

  /**
   * Validate if a query is safe to execute
   * @param {string} query - SQL query to validate
   * @returns {Object} - { isValid: boolean, error: string|null }
   */
  validate(query) {
    if (!query || typeof query !== 'string') {
      return { isValid: false, error: 'Query must be a non-empty string' };
    }

    // Remove extra whitespace and convert to uppercase for checking
    const normalizedQuery = query.trim().toUpperCase();

    // Check if query is empty
    if (normalizedQuery.length === 0) {
      return { isValid: false, error: 'Query cannot be empty' };
    }

    // Check for dangerous keywords
    for (const keyword of this.dangerousKeywords) {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      if (regex.test(normalizedQuery)) {
        return { 
          isValid: false, 
          error: `Dangerous operation detected: ${keyword}. Only SELECT queries are allowed.` 
        };
      }
    }

    // Check if query starts with SELECT
    if (!normalizedQuery.startsWith('SELECT') && !normalizedQuery.startsWith('WITH')) {
      return { 
        isValid: false, 
        error: 'Only SELECT queries are allowed. Query must start with SELECT or WITH.' 
      };
    }

    // Check for semicolons (prevent multiple queries)
    const semicolonCount = (query.match(/;/g) || []).length;
    if (semicolonCount > 1 || (semicolonCount === 1 && !query.trim().endsWith(';'))) {
      return { 
        isValid: false, 
        error: 'Multiple queries are not allowed' 
      };
    }

    // Basic SQL injection pattern detection
    const injectionPatterns = [
      /(\bOR\b|\bAND\b)\s+['"]?\d+['"]?\s*=\s*['"]?\d+['"]?/i,  // OR 1=1
      /;\s*(DROP|DELETE|TRUNCATE|ALTER)/i,  // Command chaining
      /--/,  // SQL comments
      /\/\*/,  // Multi-line comments
    ];

    for (const pattern of injectionPatterns) {
      if (pattern.test(query)) {
        return { 
          isValid: false, 
          error: 'Potentially unsafe query pattern detected' 
        };
      }
    }

    return { isValid: true, error: null };
  }

  /**
   * Sanitize query by removing comments and extra whitespace
   * @param {string} query - SQL query to sanitize
   * @returns {string} - Sanitized query
   */
  sanitize(query) {
    // Remove SQL comments
    let sanitized = query.replace(/--[^\n]*/g, '');  // Single-line comments
    sanitized = sanitized.replace(/\/\*[\s\S]*?\*\//g, '');  // Multi-line comments
    
    // Remove extra whitespace
    sanitized = sanitized.replace(/\s+/g, ' ').trim();
    
    return sanitized;
  }
}

module.exports = new QueryValidator();
