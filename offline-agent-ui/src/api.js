const API_URL = 'http://localhost:3001';

export const sendChatRequest = async (message, history) => {
  try {
    const response = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, history }), 
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    return { 
      reply: "**Error:** Could not connect to the local inference engine. Verify your Node.js backend is running.",
      error: true 
    };
  }
};