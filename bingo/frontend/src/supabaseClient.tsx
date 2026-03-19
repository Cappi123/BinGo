import './index.css'
  import { createClient } from '@supabase/supabase-js'

  const SUPABASE_PROJECT_REF = import.meta.env.VITE_SUPABASE_PROJECT_REF!
  const SUPABASE_PUBLIC_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLIC_ANON_KEY!

  const supabase = createClient(`https://${SUPABASE_PROJECT_REF}.supabase.co`, SUPABASE_PUBLIC_ANON_KEY)

  export default supabase