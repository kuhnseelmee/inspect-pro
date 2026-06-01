DO $$
DECLARE
  v_user_id uuid;
  v_org_id uuid;
BEGIN
  -- Get the user ID
  SELECT id INTO v_user_id FROM auth.users WHERE email = 'ray@ammacare.com.au';
  
  -- Get the organization ID from profiles
  SELECT org_id INTO v_org_id FROM public.profiles WHERE id = v_user_id;

  -- 1. Update Profile to super_admin
  UPDATE public.profiles 
  SET app_role = 'super_admin' 
  WHERE id = v_user_id;

  -- 2. Update/Insert org_members role
  INSERT INTO public.org_members (org_id, user_id, role)
  VALUES (v_org_id, v_user_id, 'org_admin')
  ON CONFLICT (org_id, user_id) 
  DO UPDATE SET role = 'org_admin';

  -- 3. Update auth.users metadata
  UPDATE auth.users
  SET raw_app_meta_data = raw_app_meta_data || 
      jsonb_build_object(
        'role', 'super_admin', 
        'org_id', v_org_id,
        'app_role', 'super_admin'
      )
  WHERE id = v_user_id;

  RAISE NOTICE 'User ray@ammacare.com.au upgraded for org %', v_org_id;
END $$;
