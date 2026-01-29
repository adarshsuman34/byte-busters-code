-- 1. "chat_sessions" table banata hai (har nayi chat ke liye ek entry)
CREATE TABLE public.chat_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID DEFAULT auth.uid() NOT NULL,
    title TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- User ID ko 'users' table se link karta hai (agar auth setup hai)
    CONSTRAINT fk_user
      FOREIGN KEY(user_id) 
      REFERENCES auth.users(id)
      ON DELETE CASCADE
);

-- Comment: chat_sessions table par RLS (Row Level Security) enable karta hai
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;

-- Policy: Users ko sirf apni chat sessions dekhne deta hai
CREATE POLICY "Allow user to read their own chat sessions"
ON public.chat_sessions FOR SELECT
USING (auth.uid() = user_id);

-- Policy: Users ko nayi chat sessions banane deta hai
CREATE POLICY "Allow user to create their own chat sessions"
ON public.chat_sessions FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy: Users ko apni chat sessions ka title update karne deta hai
CREATE POLICY "Allow user to update their own chat sessions"
ON public.chat_sessions FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Policy: Users ko apni chat sessions delete karne deta hai
CREATE POLICY "Allow user to delete their own chat sessions"
ON public.chat_sessions FOR DELETE
USING (auth.uid() = user_id);

---

-- 2. "chat_messages" table banata hai (har message ke liye ek entry)
CREATE TABLE public.chat_messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id UUID NOT NULL,
    role TEXT NOT NULL, -- 'user' ya 'model'
    text_content TEXT,
    image_url TEXT, -- Image ke liye
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- Har message ko ek chat_session se link karta hai
    CONSTRAINT fk_session
      FOREIGN KEY(session_id) 
      REFERENCES public.chat_sessions(id)
      ON DELETE CASCADE
);

-- Comment: chat_messages table par RLS (Row Level Security) enable karta hai
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- Policy: Users ko apni chat sessions ke messages padhne deta hai
CREATE POLICY "Allow user to read messages from their sessions"
ON public.chat_messages FOR SELECT
USING (
  auth.uid() = (
    SELECT user_id FROM public.chat_sessions
    WHERE id = chat_messages.session_id
  )
);

-- Policy: Users ko apni chat sessions mein naye messages add karne deta hai
CREATE POLICY "Allow user to create messages in their sessions"
ON public.chat_messages FOR INSERT
WITH CHECK (
  auth.uid() = (
    SELECT user_id FROM public.chat_sessions
    WHERE id = chat_messages.session_id
  )
);