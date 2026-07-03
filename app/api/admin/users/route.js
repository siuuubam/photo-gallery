import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    const { data: users } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    const { data: sessions } = await supabase
      .from('sessions')
      .select('*')
      .eq('is_active', true)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false });

    return Response.json({ users, sessions });
  } catch (error) {
    return Response.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}