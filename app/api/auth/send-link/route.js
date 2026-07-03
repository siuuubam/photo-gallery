import { supabase } from '@/lib/supabase';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req) {
  try {
    const { email } = await req.json();

    if (!email) {
      return Response.json({ error: 'Email is required' }, { status: 400 });
    }

    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (existingUser?.is_blocked) {
      return Response.json({ error: 'Access denied' }, { status: 403 });
    }

    if (!existingUser) {
      await supabase.from('users').insert({ email });
    }

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await supabase.from('magic_links').insert({
      email,
      token: otp,
      expires_at: expiresAt.toISOString(),
    });

    await resend.emails.send({
      from: 'nErv <onboarding@resend.dev>',
      to: email,
      subject: `Your nErv code: ${otp}`,
      html: `
        <div style="font-family: sans-serif; max-width: 400px; margin: 0 auto; padding: 2rem;">
          <h1 style="font-size: 1.5rem;">📷 nErv</h1>
          <p>Your login code is:</p>
          <div style="font-size: 2.5rem; font-weight: 700; letter-spacing: 0.5rem; color: #0070f3; margin: 1rem 0;">
            ${otp}
          </div>
          <p style="color: #666; font-size: 0.85rem;">This code expires in 10 minutes. If you didn't request this, ignore this email.</p>
        </div>
      `,
    });

    return Response.json({ success: true });

  } catch (error) {
    console.error('Send OTP error:', error);
    return Response.json({ error: 'Failed to send code' }, { status: 500 });
  }
}