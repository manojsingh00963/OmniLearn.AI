const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// OpenAI API config
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_KEY; // ⚠️ Keep secret in production
const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";

/**
 * Send message to backend AI and get response
 * If provider = "openai" → calls OpenAI API directly
 * Otherwise → goes through backend (blackbox, etc.)
 * @param {string} message - User input message
 * @param {"blackbox" | "openai"} provider - Which AI provider to use
 * @returns {Promise<{message: string, audio_url?: string}>}
 */
export const sendMessageToAI = async (message, provider = "openai") => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

  try {
    let response;

    if (provider === "openai") {
      // Call OpenAI API directly
      response = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini", // or "gpt-4o", "gpt-4", "gpt-3.5-turbo"
          messages: [{ role: "user", content: message }],
          max_tokens: 256,
          temperature: 0.7,
        }),
        signal: controller.signal,
      });

    } else {
      // Default → hit your backend API (blackbox or others)
      response = await fetch(`${API_BASE_URL}/api/chat/${provider}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
        signal: controller.signal,
      });
    }

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API error: ${response.status}`);
    }

    const data = await response.json();

    if (provider === "openai") {
      return {
        message: data.choices?.[0]?.message?.content || "",
      };
    }

    return data; // { message, audio_url }
  } catch (err) {
    clearTimeout(timeoutId);

    if (err.name === "AbortError") {
      console.error("Chat API Error: Request timed out");
      throw new Error("Request timed out. Please try again.");
    }

    console.error("Chat API Error:", err);
    throw err;
  }
};

/**
 * Optional: Fetch chat history from your backend (if you store it)
 */
export const fetchChatHistory = async () => {
  return [];
};
