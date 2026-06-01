DO $$
DECLARE
  v_user_id uuid;
  v_org_id uuid;
  v_role_id uuid;
BEGIN
  -- Get the user ID
  SELECT id INTO v_user_id FROM auth.users WHERE email = 'ray@ammacare.com.au';
  
  -- Get the organization ID (using the one currently linked in profile)
  SELECT org_id INTO v_org_id FROM public.profiles WHERE id = v_user_id;

  -- Get the super_admin role ID
  SELECT id INTO v_role_id FROM public.roles WHERE name = 'super_admin';

  -- 1. Update Profile
  UPDATE public.profiles 
  SET app_role = 'super_admin' 
  WHERE id = v_user_id;

  -- 2. Assign super_admin role in user_roles
  INSERT INTO public.user_roles (user_id, role_id, org_id)
  VALUES (v_user_id, v_role_id, v_org_id)
  ON CONFLICT (user_id, role_id, org_id) DO NOTHING;

  -- 3. Update auth.users metadata
  UPDATE auth.users
  SET raw_app_meta_data = raw_app_meta_data || 
      jsonb_build_object(
        'role', 'super_admin', 
        'org_id', v_org_id,
        'permissions', '["*"]'
      ),
      raw_user_meta_data = raw_user_meta_data || 
      jsonb_build_object(
        'full_name', 'Ray (Super Admin)'
      )
  WHERE id = v_user_id;

  RAISE NOTICE 'User ray@ammacare.com.au upgraded to super_admin for org %', v_org_id;
END $$;
