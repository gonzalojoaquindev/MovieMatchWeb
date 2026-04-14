/*
  Add Helper Function for Email Lookup

  Overview:
  This migration creates a helper function to look up user IDs by email address.
  This is needed for the couple connection feature where users enter their partner's email.

  New Functions:
  1. get_user_by_email(search_email text)
    - Returns the user ID for a given email address
    - Only accessible to authenticated users
    - Returns NULL if no user found

  Security:
  - Function runs with SECURITY DEFINER to access auth.users
  - Only authenticated users can call this function
  - Only returns user ID, no sensitive information
*/

CREATE OR REPLACE FUNCTION get_user_by_email(search_email text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_id uuid;
BEGIN
  SELECT id INTO user_id
  FROM auth.users
  WHERE email = search_email
  LIMIT 1;
  
  RETURN user_id;
END;
$$;

GRANT EXECUTE ON FUNCTION get_user_by_email(text) TO authenticated;
