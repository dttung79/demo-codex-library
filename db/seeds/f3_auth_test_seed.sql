-- Seed script for Feature F3 authentication test fixtures
-- Provides deterministic reader and librarian demo accounts used by automated tests

CREATE OR REPLACE FUNCTION public.create_f3_demo_user(
  user_email text,
  user_password text,
  full_name text,
  user_role public.user_role
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_id uuid;
BEGIN
  user_id := gen_random_uuid();

  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change
  )
  SELECT 
    '00000000-0000-0000-0000-000000000000'::uuid,
    user_id,
    'authenticated',
    'authenticated',
    user_email,
    crypt(user_password, gen_salt('bf')),
    now(),
    now(),
    now(),
    '',
    '',
    '',
    ''
  WHERE NOT EXISTS (
    SELECT 1 FROM auth.users WHERE email = user_email
  );

  IF NOT FOUND THEN
    SELECT id INTO user_id FROM auth.users WHERE email = user_email;
  END IF;

  INSERT INTO public.users (id, email, full_name, role)
  VALUES (user_id, user_email, full_name, user_role)
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role;

  RETURN user_id;
END;
$$;

DO $$
DECLARE
  reader_id uuid;
  librarian_id uuid;
BEGIN
  SELECT public.create_f3_demo_user('reader@example.com', 'Secret123', 'Reader Example', 'reader')
    INTO reader_id;

  SELECT public.create_f3_demo_user('librarian@example.com', 'Secret123', 'Librarian Example', 'librarian')
    INTO librarian_id;

  RAISE NOTICE 'Seeded reader@example.com with id: %', reader_id;
  RAISE NOTICE 'Seeded librarian@example.com with id: %', librarian_id;
END $$;

DROP FUNCTION public.create_f3_demo_user;
