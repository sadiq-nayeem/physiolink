import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Check if Supabase is configured
const isConfigured = !!(supabaseUrl && supabaseKey)

if (!isConfigured) {
  console.warn('Supabase not configured. Running in demo mode.')
}

export const supabase = isConfigured
  ? createClient(supabaseUrl, supabaseKey)
  : null

export const isSupabaseConfigured = isConfigured
