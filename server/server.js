require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const fs = require("fs");
const authMiddleware = require("./middleware/authMiddleware");
const prisma = require("./db"); // Prisma client instance
const data = require("./data");
const weatherRoute = require("./routes/weatherRoute");
const chatRoutes = require("./routes/chatRoute");

const app = express();
const OpenAI = require("openai");
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });




const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);


// Middleware
app.use(cors({
  origin: "http://localhost:3000", // ✅ tumhara React app ka URL
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
}));
app.use(express.json());
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use("/api/weather", weatherRoute);
app.use("/api/chat", chatRoutes);

// ------------------ MULTER SETUP (for avatar upload) ------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `avatar_${Date.now()}${ext}`;
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

// ------------------ AUTH ROUTES ------------------


// ✅ Secure avatar upload route
app.post("/auth/upload-avatar", authMiddleware, upload.single("avatar"), async (req, res) => {
  try {
    const avatarPath = `/uploads/${req.file.filename}`;

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: { avatar: avatarPath },
    });

    res.json({
      message: "Avatar uploaded successfully!",
      avatar: updatedUser.avatar,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: "Failed to upload avatar" });
  }
});


app.get("/auth/me", authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, avatar: true },
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user" });
  }
});


// ------------------ EMBEDDING ROUTE (for pgvector) ------------------
app.post("/embed", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Text is required" });

    // 1️⃣ Generate embedding from OpenAI
    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });
    const vector = embeddingResponse.data[0].embedding;

    // 2️⃣ Save to DB (JSON format)
    await prisma.embedding.create({
      data: { content: text, vector },
    });

    // 3️⃣ Combine DB embeddings + data.js for similarity check
    const allEmbeddings = await prisma.embedding.findMany();
    const combinedItems = [
      ...allEmbeddings.map(e => ({ content: e.content, vector: e.vector })),
      ...data.map(d => ({ content: d.content, vector: null })) // vector abhi null, generate karenge
    ];

    let bestMatch = null;
    let bestScore = -1;

    function cosineSimilarity(a, b) {
      const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
      const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
      const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
      return dot / (magA * magB);
    }

    for (let item of combinedItems) {
      let itemVector = item.vector;

      // Agar vector null hai (data.js), embedding generate karo
      if (!itemVector) {
        const embRes = await openai.embeddings.create({
          model: "text-embedding-3-small",
          input: item.content,
        });
        itemVector = embRes.data[0].embedding;
      }

      const score = cosineSimilarity(vector, itemVector);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = item.content;
      }
    }

    // 4️⃣ Send response with vector and best match
    res.json({
      vector,
      bestMatch,
      message: "Embedding created, saved, and matched successfully!",
    });
  } catch (error) {
    console.error("Embedding error:", error);
    res.status(500).json({ error: "Failed to create embedding" });
  }
});


// ✅ Signup
app.post("/auth/signup", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword },
    });

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.json({ token, message: "Signup successful" });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Login
app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid email or password" });

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || "default_secret",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


// ------------------ WEATHER HELPER FUNCTION ------------------
async function getWeather(city) {
  try {
    const apiKey = process.env.WEATHER_API_KEY;
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    );
    const data = await response.json();

    if (data.cod !== 200) {
      return `Sorry, I couldn’t find weather info for "${city}".`;
    }

    const description = data.weather[0].description;
    const temp = data.main.temp;
    const humidity = data.main.humidity;

    return `🌤️ Weather in ${data.name}: ${temp}°C, ${description}, Humidity: ${humidity}%.`;
  } catch (err) {
    console.error("Weather fetch error:", err);
    return "Unable to fetch weather information right now.";
  }
}



// ------------------ CHAT ROUTES (with OpenAI) ------------------

// ✅ Chat route for AI Agent
app.post("/chat", async (req, res) => {
  const { message, conversationId } = req.body;
  if (!message) return res.status(400).json({ error: "Message is required" });

  const convId = conversationId || "chat1";

  try {
    // ------------------ 0️⃣ Weather question check ------------------
    const weatherRegex = /(weather|temperature) (in|for)?\s*([a-zA-Z\s]+)/i;
    const match = message.match(weatherRegex);

    if (match) {
      const city = match[3].trim(); // ✅ city is in group 3
      const weatherInfo = await getWeather(city);

      // Save user + bot messages
      await prisma.$transaction([
        prisma.message.create({ data: { content: message, sender: "user", conversationId: convId } }),
        prisma.message.create({ data: { content: weatherInfo, sender: "bot", conversationId: convId } }),
      ]);

      return res.json({ reply: weatherInfo });
    }

    // ------------------ 1️⃣ data.js similarity check ------------------
    let bestMatch = null;
    let maxSim = -1;

    function cosineSimilarity(a, b) {
      const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
      const normA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
      const normB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
      return dot / (normA * normB);
    }

    const userEmbeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: message,
    });
    const userEmbedding = userEmbeddingResponse.data[0].embedding;

    for (let item of data) {
      const embRes = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: item.content,
      });
      const itemVector = embRes.data[0].embedding;

      const sim = cosineSimilarity(userEmbedding, itemVector);
      if (sim > maxSim) {
        maxSim = sim;
        bestMatch = item.content;
      }
    }

    // ------------------ 2️⃣ OpenAI response if no good match ------------------
    let aiReply;
    if (!bestMatch || maxSim < 0.75) {
      const aiResponse = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a helpful assistant." },
          { role: "user", content: message },
        ],
      });
      aiReply = aiResponse.choices[0].message.content;
    } else {
      aiReply = bestMatch;
    }

    // ------------------ 3️⃣ Save messages + embeddings ------------------
    const botEmbeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: aiReply,
    });
    const botEmbedding = botEmbeddingResponse.data[0].embedding;

    await prisma.$transaction([
      prisma.message.create({ data: { content: message, sender: "user", conversationId: convId } }),
      prisma.embedding.create({ data: { content: message, vector: userEmbedding } }),
      prisma.message.create({ data: { content: aiReply, sender: "bot", conversationId: convId } }),
      prisma.embedding.create({ data: { content: aiReply, vector: botEmbedding } }),
    ]);

    res.json({ reply: aiReply, context: bestMatch || null });

  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});






// ------------------ START SERVER ------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
