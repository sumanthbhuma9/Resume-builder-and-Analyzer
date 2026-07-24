import { OpenAI } from "openai";

// Gemini client using OpenAI-compatible API
const ai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export default ai;