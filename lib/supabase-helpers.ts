import type { PostgrestError } from '@supabase/supabase-js'

export function formatSupabaseError(err: PostgrestError | null | undefined) {
    if (!err) return null
    return err.message || 'Supabase error'
}

