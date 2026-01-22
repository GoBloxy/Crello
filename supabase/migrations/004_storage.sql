-- Create a bucket for attachments
INSERT INTO storage.buckets (id, name, public) VALUES ('attachments', 'attachments', true);

-- Allow authenticated users to upload files to the attachments bucket
CREATE POLICY "Authenticated users can upload attachments"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'attachments');

-- Allow board members to view attachments (simplified public access for now)
CREATE POLICY "Public access to attachments"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'attachments');
