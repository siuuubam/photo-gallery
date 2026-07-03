import { supabase } from '@/lib/supabase';
import { v4 as uuidv4 } from 'uuid';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');

    if (!token) {
      return Response.redirect(new URL('/login?error=invalid', req.url));
    }

    // Find the magic link
    const { data: magicLink } = await supabase
      .from('magic_links')
      .select('*')
      .eq('token', token)
      .eq('used', false)
      .single();

    if (!magicLink) {
      return Response.redirect(new URL('/login?error=invalid', req.url));
    }

    // Check if expired
    if (new Date(magicLink.expires_at) < new Date()) {
      return Response.redirect(new URL('/login?error=expired', req.url));
    }

    // Mark link as used
    await supabase
      .from('magic_links')
      .update({ used: true })
      .eq('token', token);

    // Create session
    const sessionToken = uuidv4();
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('email', magicLink.email)
      .single();

    await supabase.from('sessions').insert({
      user_id: user.id,
      email: magicLink.email,
      token: sessionToken,
      device: req.headers.get('user-agent'),
      expires_at: expiresAt.toISOString(),
    });

    // Redirect to home with session cookie
    const response = Response.redirect(new URL('/', req.url));
    response.headers.set(
      'Set-Cookie',
      `nerv_session=${sessionToken}; Path=/; HttpOnly; SameSite=Lax; Expires=${expiresAt.toUTCString()}`
    );

    return response;

  } catch (error) {
    console.error('Verify error:', error);
    return Response.redirect(new URL('/login?error=server', req.url));
  }
}