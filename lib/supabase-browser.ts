'use client'

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const hasEnv = Boolean(supabaseUrl && supabaseAnonKey)

export const supabaseBrowser = hasEnv
    ? createClient(supabaseUrl as string, supabaseAnonKey as string)
    : createClient('http://localhost:54321', 'public-anon-key')


