// embeddings.js
require("dotenv").config();
const OpenAI = require("openai");
const prisma = require("./db"); // Prisma client instance
const data = require("./data"); // aapka static data

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function saveDataEmbeddings() {
  for (let item of data) {
    try {
      // 1️⃣ Generate embedding for the content
      const vectorResponse = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: item.content,
      });

      const vector = vectorResponse.data[0].embedding;

      // 2️⃣ Save to DB
      await prisma.embedding.create({
        data: {
          content: item.content,
          vector, // Prisma JSON/array column mein automatically save hoga
        },
      });

      console.log(`✅ Saved embedding for: "${item.content}"`);
    } catch (err) {
      console.error("❌ Error saving:", item.content, err);
    }
  }

  console.log("🎉 All embeddings saved!");

  // 3️⃣ Fetch aur console log sab embeddings (for verification)
  try {
    const allEmbeddings = await prisma.embedding.findMany();
    console.log("\n📄 All static embeddings in DB:");
    allEmbeddings.forEach(e => console.log(`- ${e.content}`));
  } catch (err) {
    console.error("❌ Error fetching embeddings:", err);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the function
saveDataEmbeddings()
  .then(() => process.exit(0))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
