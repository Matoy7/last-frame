/**
 * Supabase connection for reader comments.
 * Both values are public by design: the anon key can only do what the row level
 * security policies in supabase/comments.sql allow. Never put the service_role key here.
 */
export const supabaseUrl = ''
export const supabaseAnonKey = ''
