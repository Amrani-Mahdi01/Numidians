-- Remove the policy that allows users to join groups by themselves
DROP POLICY IF EXISTS "Users can join groups" ON public.group_members;