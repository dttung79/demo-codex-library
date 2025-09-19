import { createClient } from '@supabase/supabase-js'

export const supabaseClient = createClient(
  import.meta.env.VITE_SUPABASE_URL ?? 'https://localhost',
  (import.meta.env.VITE_SUPABASE_ANON_KEY_PART1 ?? '') + (import.meta.env.VITE_SUPABASE_ANON_KEY_PART2 ?? ''),
)
