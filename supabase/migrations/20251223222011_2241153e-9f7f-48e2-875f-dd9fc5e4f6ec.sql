-- Add missing RLS policies for admin event management
-- Note: These policies may already exist, so using IF NOT EXISTS pattern via DO block

DO $$
BEGIN
  -- Check and create INSERT policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'events' 
    AND policyname = 'Admins can insert events'
  ) THEN
    CREATE POLICY "Admins can insert events"
    ON public.events FOR INSERT
    WITH CHECK (public.has_role(auth.uid(), 'admin'));
  END IF;

  -- Check and create UPDATE policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'events' 
    AND policyname = 'Admins can update events'
  ) THEN
    CREATE POLICY "Admins can update events"
    ON public.events FOR UPDATE
    USING (public.has_role(auth.uid(), 'admin'));
  END IF;

  -- Check and create DELETE policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'events' 
    AND policyname = 'Admins can delete events'
  ) THEN
    CREATE POLICY "Admins can delete events"
    ON public.events FOR DELETE
    USING (public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;