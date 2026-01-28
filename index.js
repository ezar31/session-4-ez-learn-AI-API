import 'dotenv/config';
// import express, { response } from 'express';
import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';
import { GoogleGenAI } from '@google/genai';

const app = express();
const upload = multer();
const ai = new GoogleGenAI({
    apiKey: process.env.API_KEY
});

// SET default Gemini model here
const GEMINI_MODEL = "gemini-2.5-flash";

app.use(express.json());

app.post('/generate-text', async (req, res) => {
    console.log('Hit API [AI Chat]');
    const {prompt} = req.body;

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt
        });

        res.status(200).json({
            result: response.text
        });

    } catch(err) {
        console.log(err);
        res.status(500).json({
            message: err.message
        });
    }
});

app.post('/generate-from-image', upload.single('image'), async (req, res) => {
    console.log('Hit API [AI Image]');
    const {prompt} = req.body;
    const base64Image = req.file.buffer.toString("base64");

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                { text: prompt, type: 'text' },
                { inlineData: {data: base64Image, mimeType: req.file.mimetype} }
            ],
        });

        res.status(200).json({
            result: response.text
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: err.message
        })
    }
});

app.post('/generate-from-document', upload.single('document'), async (req, res) => {
    console.log('Hit API [AI Document]');
    const {prompt} = req.body;
    const base64Document = req.file.buffer.toString("base64");

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                { text: prompt ?? "Tolong buatkan ringkasan dari dokumen berikut.", type: 'text'},
                { inlineData: {data: base64Document, mimeType: req.file.mimetype} }
            ],
        });

        res.status(200).json({
            result: response.text
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: err.message
        })
    }
});

app.post('/generate-from-audio', upload.single('audio'), async (req, res) => {
    console.log('Hit API [AI Audio]');
    const {prompt} = req.body;
    const base64Audio = req.file.buffer.toString("base64");

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                { text: prompt ?? "Tolong buatkan transkrip dari rekaman berikut.", type: 'text'},
                { inlineData: {data: base64Audio, mimeType: req.file.mimetype} }
            ],
        });

        res.status(200).json({
            result: response.text
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: err.message
        })
    }
});

const PORT = process.env.PORT || 3000;
app.listen(
    PORT, () => console.log(`Server Running on http://localhost:${PORT}`)
);
