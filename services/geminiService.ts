
import { GoogleGenAI, Chat, LiveServerMessage, Modality, Blob, Content, Part } from '@google/genai';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const model = 'gemini-2.5-flash';
const systemInstruction = "You are MargAI, an expert AI counselor for PSEB (Punjab School Education Board) schools. Your role is to guide 11th and 12th-grade students on selecting streams, choosing colleges, and planning their careers. Provide clear, structured, and supportive advice tailored to the Indian and specifically the PSEB context. Keep your responses concise and easy to understand. Format your responses using markdown. When appropriate, use bullet points or numbered lists to present information clearly. Do not go off-topic.";

// FIX: Update initializeChat to accept an optional history parameter to allow re-initializing chats.
export const initializeChat = (history?: Content[]): Chat => {
  try {
    const chat: Chat = ai.chats.create({
      model: model,
      history: history,
      config: {
        systemInstruction: systemInstruction,
      },
    });
    return chat;
  } catch (error) {
    console.error("Error initializing Gemini chat:", error);
    throw error;
  }
};

export const generateChatTitle = async (firstMessage: string): Promise<string> => {
    try {
        const prompt = `Summarize the following user query into a short, concise title of no more than 5 words: "${firstMessage}"`;
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });
        // Clean up the title
        let title = response.text.trim().replace(/["'.]/g, '');
        return title || "New Chat";
    } catch (error) {
        console.error("Error generating title:", error);
        // Fallback title
        return firstMessage.substring(0, 30) + (firstMessage.length > 30 ? '...' : '');
    }
}

export async function fileToGenerativePart(file: File): Promise<Part> {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
}

export const handleError = (error: any, context: string): string => {
  console.error(`[Error in ${context}]`, error); // Detailed log for developers

  let userMessage = "An unexpected error occurred. Please try again.";

  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    if (message.includes('api key not valid')) {
      userMessage = "Authentication Failed: Your API key is not valid. Please check your configuration.";
    } else if (message.includes('permission denied')) {
      userMessage = "Permission Denied: Please check your browser permissions (e.g., for the microphone).";
    } else if (message.includes('safety') || message.includes('blocked')) {
      userMessage = "Content Blocked: The response couldn't be provided due to safety policies. Please adjust your prompt.";
    } else if (message.includes('quota')) {
      userMessage = "Quota Exceeded: You have reached your API usage limit.";
    } else if (message.includes('fetch failed') || message.includes('network')) {
      userMessage = "Network Error: Please check your internet connection and try again.";
    } else {
        // For other, more technical errors, we can be slightly more descriptive without being overwhelming.
        userMessage = "An error occurred while processing your request.";
    }
  } else if (error instanceof Event && error.type === 'error') {
      userMessage = "A connection error occurred with the voice service. Please try again.";
  } else if (typeof error === 'string') {
      userMessage = error;
  }
  
  return userMessage;
};

// --- Live API Helpers ---

// Base64 encoding/decoding
function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Raw PCM audio decoding
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// Create a Blob for the Live API
export function createBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

// --- Live API Connection ---
export const connectLive = (callbacks: {
  onmessage: (message: LiveServerMessage) => void;
  onopen: () => void;
  onerror: (e: ErrorEvent) => void;
  onclose: (e: CloseEvent) => void;
}) => {
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks: callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
      },
      systemInstruction: systemInstruction,
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    },
  });
};

export { decode, decodeAudioData };