import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

/** تسجيل عملية في سجل التشغيل */
export const logAction = (action, entity, entityId, details) =>
  supabase.rpc('log_action', { p_action: action, p_entity: entity, p_entity_id: entityId ?? null, p_details: details ?? '' })
