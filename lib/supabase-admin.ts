import { createClient } from '@supabase/supabase-js';

// Server-side only client — uses service_role key which bypasses ALL RLS
// This file must NEVER be imported from client components
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  
  if (!serviceKey || serviceKey === 'PASTE_YOUR_SERVICE_ROLE_KEY_HERE') {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set in .env.local');
  }

  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}
