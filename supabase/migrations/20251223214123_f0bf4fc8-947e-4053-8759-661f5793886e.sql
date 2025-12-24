-- Create profiles table for member information
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  university TEXT,
  field_of_study TEXT,
  year_of_study TEXT,
  skills TEXT,
  avatar_url TEXT,
  bio TEXT,
  is_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create events table
CREATE TABLE public.events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  time TEXT,
  location TEXT,
  image_url TEXT,
  max_participants INTEGER,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create event registrations table
CREATE TABLE public.event_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'registered',
  registered_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(event_id, user_id)
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile" 
ON public.profiles FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Events policies (public read, only admin write - for now everyone can read)
CREATE POLICY "Anyone can view published events" 
ON public.events FOR SELECT 
USING (is_published = true);

-- Event registrations policies
CREATE POLICY "Users can view their own registrations" 
ON public.event_registrations FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can register for events" 
ON public.event_registrations FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can cancel their own registrations" 
ON public.event_registrations FOR DELETE 
USING (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_events_updated_at
BEFORE UPDATE ON public.events
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert some sample events
INSERT INTO public.events (title, description, category, date, time, location, image_url) VALUES
('Capture The Flag Challenge', 'An exciting cybersecurity competition where participants solve challenges to gain points. Test your hacking skills and learn from the best.', 'Cybersecurity', '2024-01-15 09:00:00+00', '09:00 AM', 'Online + On-site Finale', 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=80'),
('Game Development Workshop', 'Learn the fundamentals of game development using Unity. From concept to playable prototype in just one weekend.', 'Development', '2024-01-22 10:00:00+00', '10:00 AM', 'University Lab A12', 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&q=80'),
('AI & Machine Learning Bootcamp', 'Dive deep into artificial intelligence and machine learning. Hands-on projects with real-world applications.', 'AI/ML', '2024-02-05 14:00:00+00', '02:00 PM', 'Tech Hub Center', 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&q=80');
