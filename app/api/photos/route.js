import { v2 as cloudinary } from 'cloudinary';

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

    return Response.json(result.resources);

  } catch (error) {
    console.error('Fetch error:', error);
    return Response.json({ error: 'Could not load photos' }, { status: 500 });
  }
}