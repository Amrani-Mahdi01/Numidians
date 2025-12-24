-- Allow users to join teams (insert themselves)
CREATE POLICY "Users can join teams"
ON public.football_team_members
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Allow users to leave teams (delete their own membership)
CREATE POLICY "Users can leave teams"
ON public.football_team_members
FOR DELETE
USING (auth.uid() = user_id);