// Utility functions for managing interview history

const HISTORY_KEY = "interview_history";

/**
 * Create a unique hash for an interview result to detect duplicates
 * @param {Object} result - The interview result
 * @returns {string} Hash string
 */
const createResultHash = (result) => {
  if (!result.evaluations || result.evaluations.length === 0) return "";

  // Create a hash based on question content and type
  const hashParts = [
    result.type,
    ...result.evaluations.map((e) => e.question || ""),
  ];

  // For technical interviews, include code content
  if (result.type === "technical" && result.evaluations[0]?.code) {
    hashParts.push(result.evaluations[0].code.substring(0, 100)); // First 100 chars of code
  }

  return hashParts.join("|");
};

/**
 * Check if a result already exists in history
 * @param {Object} result - The interview result to check
 * @param {Array} history - Current history array
 * @returns {boolean} True if duplicate exists
 */
const isDuplicate = (result, history) => {
  const newHash = createResultHash(result);
  if (!newHash) return false;

  return history.some((item) => {
    const existingHash = createResultHash({
      type: item.type,
      evaluations: item.evaluations,
    });
    return existingHash === newHash;
  });
};

/**
 * Save interview results to history
 * @param {Object} result - The interview result to save
 * @param {Array} result.evaluations - Array of evaluation objects
 * @param {string} result.type - 'technical' or 'behavioral'
 * @param {number} result.timestamp - Timestamp when interview was completed
 */
export const saveToHistory = (result) => {
  try {
    const history = getHistory();

    // Check for duplicates before saving
    if (isDuplicate(result, history)) {
      console.log("Duplicate interview result detected, skipping save");
      return null;
    }

    const historyItem = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      type: result.type,
      evaluations: result.evaluations,
      overallScore: calculateOverallScore(result.evaluations),
    };

    // Store additional metadata for technical interviews
    if (
      result.type === "technical" &&
      result.evaluations &&
      result.evaluations[0]
    ) {
      historyItem.language = result.evaluations[0].language;
      historyItem.topic = result.evaluations[0].topic;
      historyItem.difficulty = result.evaluations[0].difficulty;
    }

    history.unshift(historyItem); // Add to beginning
    // Keep only last 50 results
    const limitedHistory = history.slice(0, 50);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(limitedHistory));
    return historyItem;
  } catch (error) {
    console.error("Error saving to history:", error);
    return null;
  }
};

/**
 * Get all interview history
 * @returns {Array} Array of interview results
 */
export const getHistory = () => {
  try {
    const history = localStorage.getItem(HISTORY_KEY);
    return history ? JSON.parse(history) : [];
  } catch (error) {
    console.error("Error reading history:", error);
    return [];
  }
};

/**
 * Get a specific interview result by ID
 * @param {string} id - The ID of the interview result
 * @returns {Object|null} The interview result or null if not found
 */
export const getHistoryItem = (id) => {
  const history = getHistory();
  return history.find((item) => item.id === id) || null;
};

/**
 * Delete a specific interview result from history
 * @param {string} id - The ID of the interview result to delete
 */
export const deleteHistoryItem = (id) => {
  try {
    const history = getHistory();
    const filtered = history.filter((item) => item.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error("Error deleting history item:", error);
    return false;
  }
};

/**
 * Clear all interview history
 */
export const clearHistory = () => {
  try {
    localStorage.removeItem(HISTORY_KEY);
    return true;
  } catch (error) {
    console.error("Error clearing history:", error);
    return false;
  }
};

/**
 * Calculate overall score from evaluations
 * @param {Array} evaluations - Array of evaluation objects
 * @returns {number} Average score
 */
const calculateOverallScore = (evaluations) => {
  if (!evaluations || evaluations.length === 0) return 0;
  const total = evaluations.reduce(
    (sum, e) => sum + (e.evaluation?.score || 0),
    0
  );
  return Math.round(total / evaluations.length);
};

/**
 * Format timestamp to readable date
 * @param {number} timestamp - Unix timestamp
 * @returns {string} Formatted date string
 */
export const formatDate = (timestamp) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;

  // Less than 1 minute ago
  if (diff < 60000) return "Just now";

  // Less than 1 hour ago
  if (diff < 3600000) {
    const minutes = Math.floor(diff / 60000);
    return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  }

  // Less than 24 hours ago
  if (diff < 86400000) {
    const hours = Math.floor(diff / 3600000);
    return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  }

  // Less than 7 days ago
  if (diff < 604800000) {
    const days = Math.floor(diff / 86400000);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  }

  // More than 7 days ago - show actual date
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
};
