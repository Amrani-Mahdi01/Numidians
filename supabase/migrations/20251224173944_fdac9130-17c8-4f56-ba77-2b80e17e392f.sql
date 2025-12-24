-- Create gaming room chat messages table
CREATE TABLE public.gaming_room_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.gaming_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create gamer profiles table
CREATE TABLE public.gamer_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  gamer_tag TEXT,
  favorite_games TEXT[] DEFAULT '{}',
  game_preferences TEXT[] DEFAULT '{}',
  skill_level TEXT DEFAULT 'beginner',
  bio TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create gaming room members table to track who's in a room
CREATE TABLE public.gaming_room_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.gaming_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(room_id, user_id)
);

-- Enable RLS
ALTER TABLE public.gaming_room_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gaming_room_members ENABLE ROW LEVEL SECURITY;

-- Gaming room messages policies
CREATE POLICY "Anyone can view room messages" ON public.gaming_room_messages
  FOR SELECT USING (true);

CREATE POLICY "Room members can send messages" ON public.gaming_room_messages
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (SELECT 1 FROM public.gaming_room_members WHERE room_id = gaming_room_messages.room_id AND user_id = auth.uid())
  );

-- Gamer profiles policies
CREATE POLICY "Anyone can view gamer profiles" ON public.gamer_profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can create their own gamer profile" ON public.gamer_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own gamer profile" ON public.gamer_profiles
  FOR UPDATE USING (auth.uid() = user_id);

-- Gaming room members policies
CREATE POLICY "Anyone can view room members" ON public.gaming_room_members
  FOR SELECT USING (true);

CREATE POLICY "Users can join rooms" ON public.gaming_room_members
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave rooms" ON public.gaming_room_members
  FOR DELETE USING (auth.uid() = user_id);

-- Enable realtime for chat messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.gaming_room_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.gaming_room_members;

-- Add trigger for gamer profile updated_at
CREATE TRIGGER update_gamer_profiles_updated_at
  BEFORE UPDATE ON public.gamer_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();