require("dotenv").config();
const app=require('./src/app');
const generateResponse=require("./src/services/ai.services")

const { createServer } = require("http");
const { Server } = require("socket.io");

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5174", // Allow frontend origin
    methods: ["GET", "POST"],
    credentials: true
  }
});

const chatHistory = [];

io.on("connection", (socket) => {
  console.log("user connected");

  socket.on("disconnect",()=>{
    console.log("user disconnected")
  })

  socket.on("ai-message", async (chatHistory) => {
    // chatHistory is already formatted for Gemini
    const response = await generateResponse(chatHistory);

    // Extract text from Gemini response
    let aiText = response;
    if (response && typeof response === 'object') {
      aiText = response.text || (response.candidates && response.candidates[0]?.content?.parts[0]?.text) || "";
    }

    // Optionally, append model response to history for next turn
    chatHistory.push({ role: "model", parts: [{ text: aiText }] });

    // Emit only the text to the frontend
    socket.emit("ai-message-response", aiText);
  });
});



httpServer.listen(3000,()=>{
    console.log("server is running on port 3000");
})