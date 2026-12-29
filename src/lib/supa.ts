import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Cliente público (anon). Nunca pongas aquí la service_role ni claves de Stripe.
const URL_SB = import.meta.env.VITE_SUPABASE_URL as string | undefined
const CLAVE = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const hayServidor = Boolean(URL_SB && CLAVE)
export const supa: SupabaseClient | null = hayServidor
  ? createClient(URL_SB!, CLAVE!, { auth: { persistSession: true, autoRefreshToken: true } })
  : null
