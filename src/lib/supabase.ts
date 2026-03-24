import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Service-role client bypasses RLS — only use in admin (local-only) context
// Explicitly opt out of Next.js Data Cache so server components always get fresh data
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  global: {
    fetch: (url, init) => fetch(url, { ...init, cache: 'no-store' }),
  },
})
