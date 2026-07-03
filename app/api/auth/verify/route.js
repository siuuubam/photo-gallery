import { supabase } from '@/lib/supabase';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req) {
  try {
    const { email, otp } = await req.json();

    const { data: magicLink, error: linkError } = await supabase
  .from('magic_links')
  .select('*')
  .eq('email', email.toLowerCase().trim())
  .eq('token', otp.trim())
  .eq('used', false)
  .order('created_at', { ascending: false })
  .limit(1)
  .single();

console.log('Magic link search:', { email, otp, magicLink, linkError });

    if (!magicLink) {
      return Response.json({ error: 'Invalid code' }, { status: 400 });
    }

    if (new Date(magicLink.expires_at) < new Date()) {
      return Response.json({ error: 'Code expired' }, { status: 400 });
    }

    await supabase
      .from('magic_links')
      .update({ used: true })
      .eq('id', magicLink.id);

    const sessionToken = uuidv4();
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    await supabase.from('sessions').insert({
      user_id: user.id,
      email,
      token: sessionToken,
      device: req.headers.get('user-agent'),
      expires_at: expiresAt.toISOString(),
    });

    return Response.json({
      success: true,
      token: sessionToken,
      expires: expiresAt.toUTCString()
    });

  } catch (error) {
    console.error('Verify OTP error:', error);
    return Response.json({ error: 'Verification failed' }, { status: 500 });
  }
}