-- Workshops table
CREATE TABLE public.workshops (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL, -- 'AI', 'Cybersecurity', 'Career Advice'
  target_year TEXT, -- '1st Year', '2nd Year', 'All'
  instructor TEXT,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE,
  time TEXT,
  location TEXT,
  max_participants INTEGER,
  image_url TEXT,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Workshop registrations
CREATE TABLE public.workshop_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  workshop_id UUID NOT NULL REFERENCES public.workshops(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  registered_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT DEFAULT 'registered',
  UNIQUE(workshop_id, user_id)
);

-- Study Rooms table
CREATE TABLE public.study_rooms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  capacity INTEGER NOT NULL DEFAULT 10,
  target_year TEXT, -- '1st Year', '2nd Year', 'All'
  amenities TEXT[], -- ['whiteboard', 'projector', 'power_outlets']
  image_url TEXT,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Study Room bookings
CREATE TABLE public.room_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.study_rooms(id) ON DELETE CASCADE,
  room_type TEXT NOT NULL DEFAULT 'study', -- 'study' or 'gaming'
  user_id UUID NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  purpose TEXT,
  status TEXT DEFAULT 'confirmed', -- 'confirmed', 'cancelled'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(room_id, date, start_time)
);

-- Gaming Rooms table
CREATE TABLE public.gaming_rooms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  capacity INTEGER NOT NULL DEFAULT 8,
  games_available TEXT[], -- ['FIFA', 'Valorant', 'CS2']
  equipment TEXT[], -- ['PS5', 'PC', 'Monitors']
  image_url TEXT,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Football Teams table
CREATE TABLE public.football_teams (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  captain_id UUID,
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Football Team members
CREATE TABLE public.football_team_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL REFERENCES public.football_teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  position TEXT, -- 'Goalkeeper', 'Defender', 'Midfielder', 'Forward'
  jersey_number INTEGER,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(team_id, user_id)
);

-- Football Matches table
CREATE TABLE public.football_matches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  home_team_id UUID NOT NULL REFERENCES public.football_teams(id) ON DELETE CASCADE,
  away_team_id UUID NOT NULL REFERENCES public.football_teams(id) ON DELETE CASCADE,
  match_date TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT NOT NULL,
  home_score INTEGER,
  away_score INTEGER,
  status TEXT DEFAULT 'scheduled', -- 'scheduled', 'in_progress', 'completed', 'cancelled'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.workshops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workshop_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gaming_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.football_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.football_team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.football_matches ENABLE ROW LEVEL SECURITY;

-- Workshops policies
CREATE POLICY "Anyone can view published workshops" ON public.workshops FOR SELECT USING (is_published = true);
CREATE POLICY "Admins can manage workshops" ON public.workshops FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Workshop registrations policies
CREATE POLICY "Users can register for workshops" ON public.workshop_registrations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their registrations" ON public.workshop_registrations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can cancel their registrations" ON public.workshop_registrations FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all registrations" ON public.workshop_registrations FOR SELECT USING (has_role(auth.uid(), 'admin'));

-- Study rooms policies
CREATE POLICY "Anyone can view study rooms" ON public.study_rooms FOR SELECT USING (true);
CREATE POLICY "Admins can manage study rooms" ON public.study_rooms FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Room bookings policies
CREATE POLICY "Authenticated users can book rooms" ON public.room_bookings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their bookings" ON public.room_bookings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can cancel their bookings" ON public.room_bookings FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all bookings" ON public.room_bookings FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage bookings" ON public.room_bookings FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Gaming rooms policies
CREATE POLICY "Anyone can view gaming rooms" ON public.gaming_rooms FOR SELECT USING (true);
CREATE POLICY "Admins can manage gaming rooms" ON public.gaming_rooms FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Football teams policies
CREATE POLICY "Anyone can view teams" ON public.football_teams FOR SELECT USING (true);
CREATE POLICY "Admins can manage teams" ON public.football_teams FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Football team members policies
CREATE POLICY "Anyone can view team members" ON public.football_team_members FOR SELECT USING (true);
CREATE POLICY "Admins can manage team members" ON public.football_team_members FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Football matches policies
CREATE POLICY "Anyone can view matches" ON public.football_matches FOR SELECT USING (true);
CREATE POLICY "Admins can manage matches" ON public.football_matches FOR ALL USING (has_role(auth.uid(), 'admin'));