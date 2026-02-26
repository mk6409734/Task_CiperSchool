const { GoogleGenAI } = require("@google/genai");

/**
 * LLM Hint Service
 * Provides intelligent hints without giving away solutions
 */
class HintService {
  constructor() {
    this.ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
  }

  /**
   * Generate a hint for a SQL assignment
   * @param {Object} params - { question, userQuery, tableSchema, attemptCount }
   * @returns {Promise<string>} - Generated hint
   */
  async generateHint({ question, userQuery, tableSchema, attemptCount = 1 }) {
    try {
      const systemInstruction = `You are a helpful SQL tutor. Your job is to provide hints to students learning SQL, NOT to give them the complete solution.

RULES:
1. Never provide the complete SQL query solution
2. Give conceptual hints about what to consider
3. Point them in the right direction without solving it for them
4. Ask guiding questions to help them think
5. Explain concepts they might be missing
6. If they're completely stuck, give a small example of the concept (not the full answer)

Be encouraging and educational. Help them learn, don't just give answers.`;

      const userPrompt = `A student is working on this SQL problem:

QUESTION: ${question}

TABLE SCHEMA:
${tableSchema}

${userQuery ? `THEIR ATTEMPT:\n${userQuery}\n\n` : ""}This is attempt #${attemptCount}.

Provide a helpful hint that guides them toward the solution without giving it away. ${attemptCount > 2 ? "They've tried multiple times, so you can be slightly more specific, but still don't give the full answer." : ""}`;

      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
          maxOutputTokens: 200,
        },
      });

      return response.text.trim();
    } catch (error) {
      console.error("Error generating hint:", error);

      // Fallback hints if API fails
      return this.getFallbackHint(attemptCount);
    }
  }

  /**
   * Provide fallback hints if LLM API is unavailable
   * @param {number} attemptCount - Number of attempts made
   * @returns {string} - Fallback hint
   */
  getFallbackHint(attemptCount) {
    const fallbackHints = [
      "Think about which tables you need to query and what columns are required.",
      "Consider using JOIN if you need to combine data from multiple tables.",
      "Remember to check your WHERE clause conditions carefully.",
      "Look at the table relationships - do you need to connect tables?",
      "Pay attention to the data types and what the question is asking for.",
    ];

    const index = Math.min(attemptCount - 1, fallbackHints.length - 1);
    return fallbackHints[index];
  }

  /**
   * Analyze query error and provide guidance
   * @param {string} error - SQL error message
   * @returns {string} - User-friendly error explanation
   */
  explainError(error) {
    const errorPatterns = {
      "syntax error":
        "There's a syntax error in your SQL query. Check for missing commas, parentheses, or keywords.",
      "does not exist":
        "The table or column you're trying to access doesn't exist. Double-check the spelling and available tables.",
      ambiguous:
        "Column reference is ambiguous. Use table aliases to specify which table the column belongs to.",
      "permission denied":
        "You don't have permission to perform this operation.",
      "invalid input syntax":
        "Invalid data type or format. Check that your values match the expected data types.",
    };

    for (const [pattern, explanation] of Object.entries(errorPatterns)) {
      if (error.toLowerCase().includes(pattern)) {
        return explanation;
      }
    }

    return "An error occurred while executing your query. Review your SQL syntax and try again.";
  }
}

module.exports = new HintService();
