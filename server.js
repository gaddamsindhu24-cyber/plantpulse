
const express = require("express");
const multer = require("multer");
const dotenv = require("dotenv");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");

dotenv.config();

const app = express();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }
});

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

app.get("/", (req, res) => {
    res.send("PlantPulse AI Plant Detection API is running!");
});

app.post("/api/detect-plant", upload.single("plantImage"), async (req, res) => {
    console.log("Plant photo received!");
    try {
        if (!req.file) {
            return res.status(400).json({
                error: "Please upload a plant photo."
            });
        }

        if (!req.file.mimetype.startsWith("image/")) {
            return res.status(400).json({
                error: "Please upload a valid image."
            });
        }

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: [
                {
                    inlineData: {
                        mimeType: req.file.mimetype,
                        data: req.file.buffer.toString("base64")
                    }
                },
                {
                    text: `You are a plant health assistant. Analyse this plant or leaf photo.
                    Identify the plant if possible.
                    Describe visible symptoms.
                    Suggest possible diseases or causes.
                    Recommend practical care and treatment.
                    If the image is unclear or insufficient, say so.
                    Do not claim a certain diagnosis when the evidence is uncertain.
                    Present the result with clear headings.`
                }
            ]
        });

        res.json({
            success: true,
            analysis: response.text
        });

   } catch (error) {
    console.error("Plant detection error:", error);

    res.status(500).json({
        error: error.message
    });
}
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`PlantPulse backend running on port ${PORT}`);
});
