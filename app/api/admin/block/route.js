import { supabase } from '@/lib/supabase';

export async function POST(req) {
  try {
    const { email, block } = await req.json();

    await supabase
      .from('users')
      .update({ is_blocked: block })
      .eq('email', email);

    if (block) {
      await supabase
        .from('sessions')
        .update({ is_active: false })
        .eq('email', email);
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: 'Failed to update' }, { status: 500 });
  }
}