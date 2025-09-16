

import { useState, useEffect, useRef } from 'react';
import './App.css';
import { io } from 'socket.io-client'; // Import socket.io-client

function App() {
  const [input, setInput] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    // Connect to backend socket.io server
    socketRef.current = io('http://localhost:3000'); // Change port if needed

    // Listen for AI response from backend
    socketRef.current.on('ai-message-response', (response) => {
      // Add bot response to chat history
      setChatHistory(prev => [...prev, { sender: "bot", text: response }]);
    });

    // Cleanup on unmount
    return () => {
      socketRef.current.disconnect();
    };
  }, []);

  // Send user message to backend via socket.io
  // This function is called when user clicks send or presses Enter
  const handleSend = () => {
    if (input.trim() === "") return;
    // Add user message to chat history
    const updatedHistory = [...chatHistory, { sender: "user", text: input }];
    setChatHistory(updatedHistory);
    // Format history for Gemini API
    const formattedHistory = updatedHistory.map(msg => ({
      role: msg.sender === "user" ? "user" : "model",
      parts: [{ text: msg.text }]
    }));
    // Emit full chat history to backend
    socketRef.current.emit('ai-message', formattedHistory);
    setInput("");
  };

    return (
      <div className="chat-bg">
        <div className="chat-container">
          <div className="chat-history">
            {chatHistory.length === 0 ? (
              <div className="start-conversation">Start conversation</div>
            ) : (
              chatHistory.map((msg, idx) => (
                <div key={idx} className={msg.sender === "user" ? "chat-message user" : "chat-message bot"}>
                  <span>{msg.text}</span>
                </div>
              ))
            )}
          </div>
          <div className="chat-input-row">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Type your message..."
              className="chat-input"
              onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
            />
            <button className="send-btn" onClick={handleSend}>Send</button>
          </div>
        </div>
      </div>
    );
}

export default App;
