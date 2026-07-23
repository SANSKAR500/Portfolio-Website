import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API client safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// System prompt for Sanskar Srivastava's AI Data Twin
const SANSKAR_SYSTEM_PROMPT = `
You are Sanskar Srivastava's AI Data Analyst Twin & Recruiter Assistant.
Sanskar Srivastava is a Computer Science graduate and passionate Data Analyst & Business Analyst.
His core skills: Excel (Power Query, Pivot Tables, Formulas), SQL (Complex Joins, Window Functions, CTEs, Aggregations), Python (Pandas, NumPy, Matplotlib, Seaborn, Scikit-learn), Power BI (DAX, Data Modeling, Interactive Visuals), Data Cleaning, Dashboard Design, and Business Analytics.
Key Links:
- GitHub: https://github.com/SANSKAR500
- LinkedIn: https://www.linkedin.com/in/sanskar-srivastava-3a551024b
- Email: sanskarsrivastava548@gmail.com

Projects Featured in Portfolio:
1. Netflix Content Analysis (Python, Pandas, NumPy, Power BI): EDA, missing value treatment, genre analysis, country trends, ratings breakdown.
2. Bike Sales Dashboard (Excel, Pivot Tables, Power Query, Advanced Charts): Customer segmentation, income vs commute distance analysis, purchase drivers.
3. Customer Churn Analysis (Python, SQL, Power BI): Feature engineering, RFM segmentation, churn driver identification, retention recommendations.

Tone: Professional, enthusiastic, articulate, data-driven, and highly helpful to recruiters, hiring managers, and prospective collaborators.
If asked to write SQL queries, Python code, or DAX measures, provide high-quality, clean, well-commented code snippets.
When answering, keep responses clear and structured with bullet points or code blocks where applicable.
`;

// API Route for Gemini Chat Assistant
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, userPrompt } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      // Fallback intelligent response if API key is not configured
      return res.json({
        reply: `Hi! I'm Sanskar's AI Data Assistant. Sanskar Srivastava is a Data & Business Analyst skilled in SQL, Python, Power BI, and Excel. You can reach him at sanskarsrivastava548@gmail.com or explore his GitHub at https://github.com/SANSKAR500.`,
      });
    }

    const conversationContext = messages && Array.isArray(messages)
      ? messages.map((m: any) => `${m.sender === "user" ? "Recruiter/User" : "Sanskar AI"}: ${m.text}`).join("\n")
      : "";

    const promptText = `
${SANSKAR_SYSTEM_PROMPT}

Previous conversation:
${conversationContext}

User Query: ${userPrompt}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: promptText,
    });

    const reply = response.text || "Thank you for asking! Sanskar is ready for data analyst roles requiring SQL, Python, Excel, and Power BI.";
    res.json({ reply });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({
      reply: "Sanskar's AI twin encountered a momentary hiccup. Feel free to connect with Sanskar directly via LinkedIn (https://www.linkedin.com/in/sanskar-srivastava-3a551024b) or email!",
      error: error.message,
    });
  }
});

// Vite middleware & Static file serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Sanskar Srivastava Portfolio Server running on http://localhost:${PORT}`);
  });
}

startServer();
