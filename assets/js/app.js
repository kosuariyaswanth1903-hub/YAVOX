const conversationHistory = [];

async function sendPrompt(value) {
  const prompt = value.trim();
  if (!prompt) return;

  addMessage("YOU", prompt);
  $("#promptInput").value = "";

  conversationHistory.push({
    role: "user",
    content: prompt
  });

  const pending = addMessage("YAVOX", "Thinking…");
  const sendButton = $(".send-button");
  sendButton.disabled = true;

  try {
    const response = await fetch(
      "https://yavox.onrender.com/api/chat",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: conversationHistory
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "AI request failed.");
    }

    const reply = data.reply;

    pending.querySelector("p").textContent = reply;

    conversationHistory.push({
      role: "assistant",
      content: reply
    });

  } catch (error) {
    pending.querySelector("p").textContent =
      "Connection error: " + error.message;
  } finally {
    sendButton.disabled = false;
  }
}



