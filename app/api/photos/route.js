import { v2 as cloudinary } from 'cloudinary';
import { supabase } from '@/lib/supabase';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function GET() {
  try {
    const result = await cloudinary.search
      .expression('folder:my-gallery AND (resource_type:image OR resource_type:video)')
      .sort_by('created_at', 'desc')
      .max_results(100)
      .execute();

    const cloudinaryPhotos = result.resources;

    // Step 1: Pull matching Supabase rows (id, visibility, etc.) in one query
    const publicIds = cloudinaryPhotos.map(p => p.public_id);

    const { data: dbPhotos, error: dbError } = await supabase
      .from('photos')
      .select('id, cloudinary_public_id, visibility, user_id')
      .in('cloudinary_public_id', publicIds);

    if (dbError) {
      console.error('Supabase fetch error:', dbError);
      // Don't fail the whole request — just return Cloudinary data without the extra fields
      return Response.json(cloudinaryPhotos);
    }

    // Step 2: Build a lookup map for fast merging
    const dbMap = new Map(dbPhotos.map(row => [row.cloudinary_public_id, row]));

    // Step 3: Merge Supabase fields onto each Cloudinary object
    const merged = cloudinaryPhotos.map(photo => {
      const dbRow = dbMap.get(photo.public_id);
      return {
        ...photo,
        id: dbRow?.id ?? null,
        visibility: dbRow?.visibility ?? null,
        user_id: dbRow?.user_id ?? null,
      };
    });

    return Response.json(merged);

  } catch (error) {
    console.error('Fetch error:', error);
    return Response.json({ error: 'Could not load photos' }, { status: 500 });
  }
}