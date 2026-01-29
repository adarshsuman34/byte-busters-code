import { createClient } from '@supabase/supabase-js';
import { ChatSession, ChatMessage } from '../types';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn("Supabase environment variables not found. App will use local state only.");
}

// Initialize Supabase client, but allow it to be null if keys are missing
export const supabase = (supabaseUrl && supabaseAnonKey) 
    ? createClient(supabaseUrl, supabaseAnonKey) 
    : null;

// --- Data Fetching ---

export const fetchChatHistory = async (): Promise<ChatSession[]> => {
    if (!supabase) return [];
    const { data, error } = await supabase
        .from('chat_sessions')
        .select(`
            id,
            title,
            created_at,
            chat_messages (id, role, text, image, created_at)
        `)
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Error fetching chat history:", error);
        throw new Error("Failed to load your chat history.");
    }
    
    // Map the Supabase response to our ChatSession type
    return data.map(session => ({
        id: session.id,
        title: session.title,
        messages: (session.chat_messages || []).sort((a: any, b: any) => 
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        ).map((msg: any) => ({
            id: msg.id,
            role: msg.role,
            text: msg.text,
            image: msg.image,
        })),
    }));
};

// --- Data Creation ---

export const createChatSession = async (title: string): Promise<ChatSession> => {
    if (!supabase) throw new Error("Supabase client not initialized.");
    
    const { data, error } = await supabase
        .from('chat_sessions')
        .insert({ title })
        .select()
        .single();
    
    if (error || !data) {
        console.error("Error creating chat session:", error);
        throw new Error("Could not start a new chat session.");
    }

    return {
        id: data.id,
        title: data.title,
        messages: [],
    };
};

export const addMessageToSession = async (sessionId: string, message: Omit<ChatMessage, 'id'>): Promise<ChatMessage> => {
    if (!supabase) throw new Error("Supabase client not initialized.");
    const { data, error } = await supabase
        .from('chat_messages')
        .insert({
            session_id: sessionId,
            role: message.role,
            text: message.text,
            image: message.image,
        })
        .select()
        .single();

    if (error || !data) {
        console.error("Error adding message:", error);
        throw new Error("Failed to save your message.");
    }

    return {
        id: data.id,
        role: data.role,
        text: data.text || '',
        image: data.image
    };
};

// --- Data Updates ---

export const updateChatTitle = async (sessionId: string, newTitle: string): Promise<void> => {
    if (!supabase) return;
    const { error } = await supabase
        .from('chat_sessions')
        .update({ title: newTitle })
        .match({ id: sessionId });
    
    if (error) {
        console.error("Error updating chat title:", error);
        // Don't throw, as this is a non-critical update
    }
};

// --- Data Deletion ---

export const deleteAllChats = async (): Promise<void> => {
    if (!supabase) return;
    const { error } = await supabase.rpc('delete_all_chats');

    if (error) {
        console.error("Error deleting all chats:", error);
        throw new Error("Failed to clear chat history.");
    }
};
