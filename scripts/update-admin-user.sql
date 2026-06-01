-- SQL script to update user role and permissions
-- Run this in Supabase SQL Editor

-- Update the user profile with admin role
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
    jsonb_set(
        COALESCE(raw_user_meta_data, '{}'::jsonb),
        '{role}',
        '"admin"'
    ),
    '{permissions_role}',
    '"super_admin"'
)
WHERE email = 'ray@ammacare.com.au';

-- Update the profiles table if it exists
UPDATE profiles
SET 
    role = 'admin',
    permissions_role = 'super_admin'
WHERE email = 'ray@ammacare.com.au';

-- Verify the update
SELECT 
    id,
    email,
    raw_user_meta_data->>'role' as role,
    raw_user_meta_data->>'permissions_role' as permissions_role,
    created_at
FROM auth.users
WHERE email = 'ray@ammacare.com.au';

-- Also check profiles table
SELECT 
    id,
    email,
    role,
    permissions_role,
    org_id
FROM profiles
WHERE email = 'ray@ammacare.com.au';