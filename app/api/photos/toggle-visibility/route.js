import { cookies } from 'next/headers';
import { supabase } from '@/lib/supabase';

export async function POST(req) {
  try {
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

    const { photoId } = await req.json();

    if (!photoId) {
      return Response.json({ error: 'photoId is required' }, { status: 400 });
    }

    // Step 1: Fetch the photo and confirm it belongs to this user
    const { data: photo, error: fetchError } = await supabase
      .from('photos')
      .select('id, user_id, visibility')
      .eq('id', photoId)
      .single();

    if (fetchError || !photo) {
      return Response.json({ error: 'Photo not found' }, { status: 404 });
    }

    if (photo.user_id !== session.user_id) {
      return Response.json({ error: 'Not authorized to edit this photo' }, { status: 403 });
    }

    // Step 2: Flip visibility
    const newVisibility = photo.visibility === 'public' ? 'private' : 'public';

    const { data: updated, error: updateError } = await supabase
      .from('photos')
      .update({ visibility: newVisibility })
      .eq('id', photoId)
      .select()
      .single();

    if (updateError) {
      return Response.json({ error: 'Failed to update visibility' }, { status: 500 });
    }

    return Response.json({ success: true, photo: updated });

  } catch (error) {
    console.error('Toggle visibility error:', error);
    return Response.json({ error: 'Something went wrong' }, { status: 500 });
  }
}