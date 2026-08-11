import { v2 as cloudinary } from 'cloudinary';
import { cookies } from 'next/headers';
import { supabase } from '@/lib/supabase';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req) {
  try {
    // Step 1: Identify the logged-in user from their session cookie
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get('nerv_session')?.value;

    if (!sessionToken) {
      return Response.json({ error: 'Not logged in' }, { status: 401 });
    }

    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .select('user_id')
      .eq('token', sessionToken)
      .single();

    if (sessionError || !session) {
      return Response.json({ error: 'Invalid or expired session' }, { status: 401 });
    }

    const userId = session.user_id;

    // Step 2: Read the uploaded file + optional caption from the form
    const formData = await req.formData();
    const file = formData.get('file');
    const caption = formData.get('caption') || null;
    const visibility = formData.get('visibility') === 'public' ? 'public' : 'private';

    if (!file) {
      return Response.json({ error: 'No file provided' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Step 3: Upload to Cloudinary (unchanged from before)
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { folder: 'my-gallery', resource_type: 'auto' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(buffer);
    });

    // Step 4: Insert a matching row into the photos table
    const mediaType = result.resource_type === 'video' ? 'video' : 'image';

    const { data: photoRow, error: insertError } = await supabase
      .from('photos')
      .insert({
        user_id: userId,
        cloudinary_public_id: result.public_id,
        url: result.secure_url,
        media_type: mediaType,
        caption: caption,
        visibility: visibility,
      })
      .select()
      .single();

    if (insertError) {
      console.error('Supabase insert error:', insertError);
      return Response.json({ error: 'Upload succeeded but saving failed' }, { status: 500 });
    }

    return Response.json({
      url: result.secure_url,
      public_id: result.public_id,
      photo: photoRow,
    });

  } catch (error) {
    console.error('Upload error:', error);
    return Response.json({ error: 'Upload failed' }, { status: 500 });
  }
}