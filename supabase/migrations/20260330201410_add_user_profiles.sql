/*
  Add User Profiles Table

  Overview:
  This migration creates a profiles table to store additional user information
  beyond what's in auth.users. This allows couples to have display names and
  other profile information.

  New Tables:
  1. profiles
    - id (uuid, primary key, references auth.users)
    - name (text) - Display name for the user
    - avatar_url (text, nullable) - Profile picture URL
    - created_at (timestamptz)
    - updated_at (timestamptz)

  Security:
  - Enable RLS on profiles table
  - Users can view any authenticated user's profile
  - Users can only update their own profile
  - Users can insert their own profile
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
