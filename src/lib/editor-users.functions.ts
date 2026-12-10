import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
// Roles are never inferred from user-editable metadata. This view is read-only.
export const listEditorUsers = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: admin, error } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (error || !admin) throw new Error('Admin access required');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: roles, error: rolesError } = await supabaseAdmin.from('user_roles').select('user_id').eq('role', 'admin').limit(100);
  if (rolesError) throw new Error('Could not load editor users');
  return Promise.all((roles ?? []).map(async r => {
    const { data, error: userError } = await supabaseAdmin.auth.admin.getUserById(r.user_id);
    if (userError) throw new Error('Could not load editor users');
    return { id: r.user_id, email: data.user?.email ?? '', createdAt: data.user?.created_at ?? '', lastSignIn: data.user?.last_sign_in_at ?? null };
  }));
});
