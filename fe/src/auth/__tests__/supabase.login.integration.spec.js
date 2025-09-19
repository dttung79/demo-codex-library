import { describe, expect, it } from 'vitest'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://hhlnvxvmhfhflcywqiyk.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhobG52eHZtaGZoZmxjeXdxaXlrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMTkyNzEsImV4cCI6MjA3MzU5NTI3MX0.hXnglfV6tRaUj6vWING4HqKZTus6BRv4hMkuFFDgex8'

const readerCredentials = {
  email: 'tungreader@gmail.com',
  password: 'Password123!',
}

describe('Supabase auth live integration', () => {
  const client = createClient(supabaseUrl, supabaseAnonKey)

  it(
    'authenticates reader credentials successfully',
    async () => {
      const { data, error } = await client.auth.signInWithPassword(readerCredentials)

      expect(error).toBeNull()
      expect(data.session).not.toBeNull()
      expect(data.session?.user.email).toBe(readerCredentials.email)

      await client.auth.signOut()
    },
    20000,
  )
})
