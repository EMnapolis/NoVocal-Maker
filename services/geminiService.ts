import { GoogleGenAI } from "@google/genai";

const getGeminiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateLyrics = async (audioFile: File): Promise<string> => {
  try {
    const ai = getGeminiClient();
    
    // Convert file to base64
    const base64Data = await fileToBase64(audioFile);
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          inlineData: {
            mimeType: audioFile.type,
            data: base64Data
          }
        },
        {
          text: `You are a professional Karaoke lyrics transcriber. 
          Listen to the attached audio file carefully.
          Please transcribe the lyrics of the song exactly as heard. 
          Structure the output clearly with line breaks for each phrase.
          Identify sections like [Verse], [Chorus], [Bridge] in brackets.
          Do not include any introductory text or conversational filler. Just the lyrics.`
        }
      ]
    });

    return response.text || "No lyrics could be generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate lyrics from AI.");
  }
};

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        // Remove the Data-URL declaration (e.g. "data:audio/mp3;base64,")
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error("Failed to process file."));
      }
    };
    reader.onerror = error => reject(error);
  });
};