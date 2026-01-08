import { useState } from "react";
import axios from "axios";

export default function Chat() {
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    const text = question.trim();
    if (!text) return;

    setQuestion("");
    setLoading(true);

    setChat(prev => [...prev, { from: "user", text }]);

    try {
      const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: "google/gemini-2.0-flash-001",
          messages: [
            ...chat.map(msg => ({
              role: msg.from === "user" ? "user" : "assistant",
              content: msg.text
            })),
            { role: "user", content: text }
          ]
        },
        {
          headers: {
            Authorization:
            
              "Bearer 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",
            "HTTP-Referer": "https://your-site.com",
            "X-Title": "Your App Name"
          }
        }
      );

      const aiResponse =
        response?.data?.choices?.[0]?.message?.content ||
        "No response received.";

      setChat(prev => [...prev, { from: "ai", text: aiResponse }]);
    } catch (error) {
      console.error(error);
      setChat(prev => [
        ...prev,
        { from: "ai", text: "Error generating response." }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "850px",      
        margin: "0 auto",
        width: "100%"           
      }}
    >
      <h2 style={{ fontSize: "24px", marginBottom: "10px" }}>Chat  with AI</h2>

      <div
        style={{
          height: "430px",                
          
          border: "1px solid #ccc",
          padding: "15px",                // ✓ larger padding
          overflowY: "auto",
          marginBottom: "20px",
          borderRadius: "10px",           // ✓ modernized contour
          background: "#fafafa"           // ✓ clean neutral backdrop
        }}
      >
        {chat.map((msg, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: msg.from === "user" ? "flex-end" : "flex-start",
              marginBottom: "14px"         // ✓ more breathing room
            }}
          >
            <span
              style={{
                display: "inline-block",
                padding: "12px 16px",       // ✓ bigger message bubble
                borderRadius: "10px",
                maxWidth: "70%",            // ✓ optimized for laptop widths
                fontSize: "16px",           // ✓ improved readability
                lineHeight: "1.4",
                background:
                  msg.from === "user" ? "#3b82f6" : "#f1f1f1",
                color: msg.from === "user" ? "#fff" : "#000",
                wordBreak: "break-word"
              }}
            >
              {msg.text}
            </span>
          </div>
        ))}

        {loading && (
          <div style={{ opacity: 0.8, fontSize: "15px" }}>Thinking...</div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          gap: "12px"
        }}
      >
        <input
          type="text"
          value={question}
          onChange={e => setQuestion(e.target.value)}
          placeholder="Ask something..."
          style={{
            flex: 1,
            padding: "14px 16px",            // ✓ bigger and more ergonomic
            fontSize: "16px",
            borderRadius: "8px",
            border: "1px solid #ccc"
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "14px 28px",            // ✓ bigger button for laptops
            fontSize: "16px",
            background: "#3b82f6",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            opacity: loading ? 0.6 : 1
          }}
        >
          Send
        </button>
      </form>
    </div>
  );
}