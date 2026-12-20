/**
 * Supabase connection for reader comments.
 * Both values are public by design: the publishable key can only do what the row level
 * security policies in supabase/comments.sql allow. Never put a secret/service_role key here.
 */
export const supabaseUrl = 'https://jpkpzwshylbbdnpncsgi.supabase.co'
export const supabaseAnonKey = 'sb_publishable_htgBFyMkBgj_eoqHPd9zEw_3DUpFDFo'
