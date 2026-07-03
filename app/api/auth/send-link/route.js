import { supabase } from '@/lib/supabase';
import { Resend } from 'resend';
import { v4 as uuidv4 } from 'uuid';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req) {
  try {
    const { email } = await req.json();

    if (!email) {
      return Response.json({ error: 'Email is required' }, { status: 400 });
    }

    // Check if user is blocked
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (existingUser?.is_blocked) {
      return Response.json({ error: 'Access denied' }, { status: 403 });
    }

    // Create user if doesn't exist
    if (!existingUser) {
      await supabase.from('users').insert({ email });
    }

    // Create magic link token
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    await supabase.from('magic_links').insert({
      email,
      token,
      expires_at: expiresAt.toISOString(),
    });

    // Send email
    const loginUrl = `${process.env.NEXTAUTH_URL}/api/auth/verify?token=${token}`;

    await resend.emails.send({
      from: 'nErv <onboarding@resend.dev>',
      to: email,
      subject: 'Your nErv login link',
      html: `
        <div style="font-family: sans-serif; max-width: 400px; margin: 0 auto; padding: 2rem;">
          <h1 style="font-size: 1.5rem;">📷 nErv</h1>
          <p>Click the button below to log in. This link expires in 15 minutes.</p>
          <a href="${loginUrl}" style="display: inline-block; background: #0070f3; color: white; padding: 0.75rem 1.5rem; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 1rem 0;">
            Log in to nErv
          </a>
          <p style="color: #666; font-size: 0.85rem;">If you didn't request this, ignore this email.</p>
        </div>
      `,
    });

    return Response.json({ success: true });

  } catch (error) {
    console.error('Send link error:', error);
    return Response.json({ error: 'Failed to send link' }, { status: 500 });
  }
}