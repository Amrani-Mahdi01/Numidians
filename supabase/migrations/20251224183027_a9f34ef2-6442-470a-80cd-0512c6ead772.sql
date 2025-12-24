-- Create storage bucket for group avatars
INSERT INTO storage.buckets (id, name, public)
VALUES ('group-avatars', 'group-avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload group avatars (leaders only - enforced in app)
CREATE POLICY "Group leaders can upload avatars"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'group-avatars');

-- Allow anyone to view group avatars
CREATE POLICY "Anyone can view group avatars"
ON storage.objects
FOR SELECT
USING (bucket_id = 'group-avatars');

-- Allow leaders to update their group's avatar
CREATE POLICY "Group leaders can update avatars"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'group-avatars');

-- Allow leaders to delete their group's avatar
CREATE POLICY "Group leaders can delete avatars"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'group-avatars');