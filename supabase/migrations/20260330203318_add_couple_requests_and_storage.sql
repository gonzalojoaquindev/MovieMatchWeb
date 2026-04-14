/*
  Add Couple Requests and Profile Picture Storage

  Overview:
  This migration creates a couple_requests table to handle partner connection requests
  and sets up storage for profile pictures.

  New Tables:
  1. couple_requests
    - id (uuid, primary key)
    - from_user_id (uuid) - User who sent the request
    - to_user_id (uuid) - User who receives the request
    - status (text) - 'pending', 'accepted', 'rejected'
    - created_at (timestamptz)
    - updated_at (timestamptz)
    - Unique constraint on (from_user_id, to_user_id)

  Storage:
  - Create 'avatars' storage bucket for profile pictures
  - Public access for reading avatars
  - Authenticated users can upload their own avatar

  Security:
  - Enable RLS on couple_requests
  - Users can view requests where they are sender or receiver
  - Users can insert requests (create new requests)
  - Users can update requests where they are the receiver (accept/reject)
  - Storage policies allow authenticated users to upload/update their own avatar
  - All users can read avatars
*/

CREATE TABLE IF NOT EXISTS couple_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  to_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(from_user_id, to_user_id)
);

ALTER TABLE couple_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their requests"
  ON couple_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = from_user_id OR auth.uid() = to_user_id);

CREATE POLICY "Users can create requests"
  ON couple_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = from_user_id);

CREATE POLICY "Recipients can update requests"
  ON couple_requests FOR UPDATE
  TO authenticated
  USING (auth.uid() = to_user_id)
  WITH CHECK (auth.uid() = to_user_id);

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Anyone can view avatars"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'avatars');

CREATE POLICY "Authenticated users can upload avatar"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars' AND
    (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'avatars' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete own avatar"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );
