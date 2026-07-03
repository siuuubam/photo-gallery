import { supabase } from '@/lib/supabase';
import { v4 as uuidv4 } from 'uuid';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');

    if (!token) {
      return Response.redirect(new URL('/login?error=invalid', req.url));
    }

    const { data: magicLink } = await supabase
      .from('magic_links')
      .select('*')
      .eq('token', token)
      .eq('used', false)
      .single();

    if (!magicLink) {
      return Response.redirect(new URL('/login?error=invalid', req.url));
    }

    if (new Date(magicLink.expires_at) < new Date()) {
      return Response.redirect(new URL('/login?error=expired', req.url));
    }

    await supabase
      .from('magic_links')
      .update({ used: true })
      .eq('token', token);

    const sessionToken = uuidv4();
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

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

    const expiresUTC = expiresAt.toUTCString();

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Logging you in...</title>
        </head>
        <body>
          <p>Logging you in, please wait...</p>
          <script>
            // Set cookie
            document.cookie = "nerv_session=${sessionToken}; path=/; expires=${expiresUTC}; SameSite=Lax; Secure";
            
            // Wait a moment then redirect
            setTimeout(function() {
              window.location.replace("/");
            }, 1000);
          </script>
        </body>
      </html>
    `;

    return new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html',
        'Set-Cookie': `nerv_session=${sessionToken}; Path=/; SameSite=Lax; Secure; Expires=${expiresUTC}`,
        'Cache-Control': 'no-store'
      }
    });

  } catch (error) {
    console.error('Verify error:', error);
    return Response.redirect(new URL('/login?error=server', req.url));
  }
}