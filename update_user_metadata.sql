DO $$
DECLARE
  v_user_id uuid;
BEGIN
  SELECT id INTO v_user_id FROM auth.users WHERE email = 'ray@ammacare.com.au';

  -- Update raw_user_meta_data as well, since frontend seems to rely on it
  UPDATE auth.users
  SET raw_user_meta_data = raw_user_meta_data || 
      jsonb_build_object(
        'role', 'super_admin',
        'permissions_role', 'super_admin',
        'app_role', 'super_admin'
      )
  WHERE id = v_user_id;

  RAISE NOTICE 'Updated user_metadata for ray@ammacare.com.au';
END $$;
