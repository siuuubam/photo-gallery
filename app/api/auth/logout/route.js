import { supabase } from '@/lib/supabase';

export async function POST(req) {
  try {
    const { all } = await req.json();
    const sessionToken = req.cookies.get('nerv_session')?.value;

    if (!sessionToken) {
      return Response.json({ error: 'Not logged in' }, { status: 401 });
    }

    if (all) {
      // Get user email from current session
      const { data: session } = await supabase
        .from('sessions')
        .select('email')
        .eq('token', sessionToken)
        .single();

      if (session) {
        // Deactivate ALL sessions for this user
        await supabase
          .from('sessions')
          .update({ is_active: false })
          .eq('email', session.email);
      }
    } else {
      // Logout just this device
      await supabase
        .from('sessions')
        .update({ is_active: false })
        .eq('token', sessionToken);
    }

    const response = Response.json({ success: true });
    response.headers.set(
      'Set-Cookie',
      'nerv_session=; Path=/; HttpOnly; Expires=Thu, 01 Jan 1970 00:00:00 GMT'
    );

    return response;

  } catch (error) {
    console.error('Logout error:', error);
    return Response.json({ error: 'Logout failed' }, { status: 500 });
  }
}