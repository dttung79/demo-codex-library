-- Supabase Database Setup for Digital Library
-- Creates core tables, constraints, and RLS policies

-- ✅ ĐÃ CHẠY THÀNH CÔNG: Toàn bộ script đã được chạy thành công 100%
-- 🎉 HOÀN THÀNH: Database đã sẵn sàng với demo users và cron job tự động

-- Extensions
create extension if not exists "pgcrypto";

-- Enum Types
do $$ begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('reader', 'librarian');
  end if;
  if not exists (select 1 from pg_type where typname = 'reservation_status') then
    create type public.reservation_status as enum ('active', 'expired', 'fulfilled');
  end if;
end $$;

-- Helper function to auto-update updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Users (profile) table referencing auth.users
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text,
  role public.user_role not null default 'reader',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_users_set_updated_at
before update on public.users
for each row execute function public.set_updated_at();

-- Books table
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  cover_image_url text,
  description text,
  category text,
  isbn text unique,
  total_copies int not null default 1 check (total_copies >= 0),
  available_copies int not null default 1 check (available_copies >= 0 and available_copies <= total_copies),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_books_title on public.books (lower(title));
create index if not exists idx_books_author on public.books (lower(author));

create trigger trg_books_set_updated_at
before update on public.books
for each row execute function public.set_updated_at();

-- Borrows (loan history)
create table if not exists public.borrows (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  borrow_date date not null default current_date,
  due_date date not null,
  return_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (borrow_date <= due_date)
);

create index if not exists idx_borrows_user on public.borrows (user_id, borrow_date desc);
create index if not exists idx_borrows_book on public.borrows (book_id, borrow_date desc);

create trigger trg_borrows_set_updated_at
before update on public.borrows
for each row execute function public.set_updated_at();

-- Reservations (holds)
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  reservation_date timestamptz not null default now(),
  expires_at timestamptz not null,
  status public.reservation_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (expires_at > reservation_date)
);

create index if not exists idx_reservations_user_status on public.reservations (user_id, status);
create index if not exists idx_reservations_book_status on public.reservations (book_id, status);
-- At most one active reservation per user per book
create unique index if not exists reservations_unique_active_per_user_book
  on public.reservations (user_id, book_id)
  where status = 'active';

create trigger trg_reservations_set_updated_at
before update on public.reservations
for each row execute function public.set_updated_at();

-- Likes (user likes book) - many-to-many
create table if not exists public.likes (
  user_id uuid not null references public.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, book_id)
);

create index if not exists idx_likes_book on public.likes (book_id);
create index if not exists idx_likes_user on public.likes (user_id);

-- Enable Row Level Security
alter table public.users enable row level security;
alter table public.books enable row level security;
alter table public.borrows enable row level security;
alter table public.reservations enable row level security;
alter table public.likes enable row level security;

-- Policies: users (profiles)
do $$ begin
  -- Select own profile
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'users' and policyname = 'Users can select own profile'
  ) then
    create policy "Users can select own profile"
      on public.users for select to authenticated
      using (auth.uid() = id);
  end if;

  -- Insert own profile row
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'users' and policyname = 'Users can insert own profile'
  ) then
    create policy "Users can insert own profile"
      on public.users for insert to authenticated
      with check (auth.uid() = id);
  end if;

  -- Update own profile
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'users' and policyname = 'Users can update own profile'
  ) then
    create policy "Users can update own profile"
      on public.users for update to authenticated
      using (auth.uid() = id)
      with check (auth.uid() = id);
  end if;
end $$;

-- Policies: books
do $$ begin
  -- Read books for all authenticated users
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'books' and policyname = 'Read books for authenticated'
  ) then
    create policy "Read books for authenticated"
      on public.books for select to authenticated
      using (true);
  end if;

  -- Allow anonymous users to read books (public catalog)
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'books' and policyname = 'Read books for anon'
  ) then
    create policy "Read books for anon"
      on public.books for select to anon
      using (true);
  end if;

  -- Librarians can manage books (insert/update/delete)
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'books' and policyname = 'Librarians manage books'
  ) then
    create policy "Librarians manage books"
      on public.books for all to authenticated
      using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'librarian'))
      with check (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'librarian'));
  end if;
end $$;

-- Policies: borrows
do $$ begin
  -- Users can view their own borrow records
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'borrows' and policyname = 'Users read own borrows'
  ) then
    create policy "Users read own borrows"
      on public.borrows for select to authenticated
      using (user_id = auth.uid());
  end if;

  -- Librarians can read all
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'borrows' and policyname = 'Librarians read borrows'
  ) then
    create policy "Librarians read borrows"
      on public.borrows for select to authenticated
      using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'librarian'));
  end if;

  -- Librarians manage borrows (insert/update/delete)
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'borrows' and policyname = 'Librarians manage borrows'
  ) then
    create policy "Librarians manage borrows"
      on public.borrows for all to authenticated
      using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'librarian'))
      with check (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'librarian'));
  end if;
end $$;

-- Policies: reservations
do $$ begin
  -- Users can read their own reservations
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'reservations' and policyname = 'Users read own reservations'
  ) then
    create policy "Users read own reservations"
      on public.reservations for select to authenticated
      using (user_id = auth.uid());
  end if;

  -- Librarians can read all reservations
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'reservations' and policyname = 'Librarians read reservations'
  ) then
    create policy "Librarians read reservations"
      on public.reservations for select to authenticated
      using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'librarian'));
  end if;

  -- Users can create/cancel their own reservations
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'reservations' and policyname = 'Users insert own reservations'
  ) then
    create policy "Users insert own reservations"
      on public.reservations for insert to authenticated
      with check (user_id = auth.uid());
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'reservations' and policyname = 'Users delete own reservations'
  ) then
    create policy "Users delete own reservations"
      on public.reservations for delete to authenticated
      using (user_id = auth.uid());
  end if;

  -- Librarians manage all reservations
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'reservations' and policyname = 'Librarians manage reservations'
  ) then
    create policy "Librarians manage reservations"
      on public.reservations for all to authenticated
      using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'librarian'))
      with check (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'librarian'));
  end if;
end $$;

-- Policies: likes
do $$ begin
  -- Authenticated users can read likes (e.g., for counts)
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'likes' and policyname = 'Read likes for authenticated'
  ) then
    create policy "Read likes for authenticated"
      on public.likes for select to authenticated
      using (true);
  end if;

  -- Users can like a book (insert their own like)
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'likes' and policyname = 'Users insert own like'
  ) then
    create policy "Users insert own like"
      on public.likes for insert to authenticated
      with check (user_id = auth.uid());
  end if;

  -- Users can unlike (delete) their own like
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'likes' and policyname = 'Users delete own like'
  ) then
    create policy "Users delete own like"
      on public.likes for delete to authenticated
      using (user_id = auth.uid());
  end if;
end $$;

-- Note: Limit of max 3 active reservations per user is intended at app level.
-- If you prefer enforcing in DB, add a trigger to count active rows per user before insert/update.

-- ✅ ĐÃ CHẠY THÀNH CÔNG: Create demo users using direct auth.users insertion
-- Helper function to create user and profile
CREATE OR REPLACE FUNCTION create_demo_user(
  user_email text,
  user_password text,
  full_name text,
  user_role user_role
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_id uuid;
BEGIN
  -- Generate a new UUID for the user
  user_id := gen_random_uuid();
  
  -- Insert into auth.users (if not exists)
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

  -- If user already exists, get existing ID
  IF NOT FOUND THEN
    SELECT id INTO user_id FROM auth.users WHERE email = user_email;
  END IF;

  -- Create profile in public.users
  INSERT INTO public.users(id, email, full_name, role)
  VALUES (user_id, user_email, full_name, user_role)
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role;

  RETURN user_id;
END;
$$;

-- Create demo users
DO $$
DECLARE
  lib_id uuid;
  reader_id uuid;
BEGIN
  -- Create librarian user
  SELECT create_demo_user('tunglib@example.com', 'Password123!', 'Tung Librarian', 'librarian') INTO lib_id;
  RAISE NOTICE 'Created librarian user with ID: %', lib_id;

  -- Create reader user  
  SELECT create_demo_user('tungreader@example.com', 'Password123!', 'Tung Reader', 'reader') INTO reader_id;
  RAISE NOTICE 'Created reader user with ID: %', reader_id;
END $$;

-- Clean up: Drop the helper function
DROP FUNCTION create_demo_user;

-- Inventory and business logic triggers

-- Reservation trigger: enforce max 3 active reservations and hold a copy
create or replace function public.handle_reservation_inventory_and_limits()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_rows int;
begin
  if tg_op = 'INSERT' then
    -- Enforce maximum 3 active reservations per user
    if (select count(*) from public.reservations r where r.user_id = new.user_id and r.status = 'active') >= 3 then
      raise exception 'User % has reached the maximum of 3 active reservations', new.user_id;
    end if;

    -- Reserve a copy: atomically decrement if available
    update public.books b
      set available_copies = available_copies - 1
      where b.id = new.book_id and b.available_copies > 0
      returning 1 into updated_rows;
    if coalesce(updated_rows, 0) = 0 then
      raise exception 'No available copies for book % to reserve', new.book_id;
    end if;
    return new;
  elsif tg_op = 'UPDATE' then
    -- Release when expiring/canceling an active reservation
    if old.status = 'active' and new.status = 'expired' then
      update public.books set available_copies = available_copies + 1 where id = old.book_id;
    end if;
    return new;
  elsif tg_op = 'DELETE' then
    if old.status = 'active' then
      update public.books set available_copies = available_copies + 1 where id = old.book_id;
    end if;
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_reservations_inventory on public.reservations;
create trigger trg_reservations_inventory
before insert or update or delete on public.reservations
for each row execute function public.handle_reservation_inventory_and_limits();

-- Borrow trigger: prevent borrow if no copies, and manage inventory/fulfillment
create or replace function public.handle_borrow_inventory()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_rows int;
  has_active_reservation boolean;
begin
  if tg_op = 'INSERT' then
    -- If user has an active reservation for this book, mark it fulfilled and do not decrement copies again
    select exists (
      select 1 from public.reservations r
      where r.user_id = new.user_id and r.book_id = new.book_id and r.status = 'active'
    ) into has_active_reservation;

    if has_active_reservation then
      update public.reservations
        set status = 'fulfilled', updated_at = now()
        where user_id = new.user_id and book_id = new.book_id and status = 'active';
      -- inventory was already held by reservation
      return new;
    end if;

    -- Otherwise, atomically decrement available copies, or block if none
    update public.books b
      set available_copies = available_copies - 1
      where b.id = new.book_id and b.available_copies > 0
      returning 1 into updated_rows;
    if coalesce(updated_rows, 0) = 0 then
      raise exception 'No available copies for book % to borrow', new.book_id;
    end if;
    return new;

  elsif tg_op = 'UPDATE' then
    -- When a book is returned (return_date transitions from null to not null), release a copy
    if old.return_date is null and new.return_date is not null then
      update public.books set available_copies = available_copies + 1 where id = new.book_id;
    end if;
    return new;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_borrows_inventory on public.borrows;
create trigger trg_borrows_inventory
before insert or update on public.borrows
for each row execute function public.handle_borrow_inventory();

-- Scheduled job: expire reservations and release copies
create or replace function public.expire_reservations_and_release()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
begin
  with expired as (
    update public.reservations r
      set status = 'expired', updated_at = now()
      where r.status = 'active' and r.expires_at <= now()
      returning r.book_id
  ), counts as (
    select book_id, count(*) as cnt from expired group by book_id
  )
  update public.books b
    set available_copies = available_copies + c.cnt
    from counts c
    where b.id = c.book_id;
end;
$$;

-- ✅ ĐÃ CHẠY THÀNH CÔNG: Enable pg_cron and schedule the expiration job every 5 minutes
-- Cron job đã được tạo và đang active
create extension if not exists pg_cron;
do $$
begin
  if not exists (select 1 from cron.job where jobname = 'expire_reservations') then
    perform cron.schedule('expire_reservations', '*/5 * * * *', 'select public.expire_reservations_and_release();');
  end if;
end $$;
