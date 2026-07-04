import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function DELETE(req) {
  try {
    const { public_id, resource_type } = await req.json();

    if (!public_id) {
      return Response.json({ error: 'No public_id provided' }, { status: 400 });
    }

    // Delete with correct resource type (image, video, raw)
    await cloudinary.uploader.destroy(public_id, {
      resource_type: resource_type || 'image'
    });

    return Response.json({ success: true });

  } catch (error) {
    console.error('Delete error:', error);
    return Response.json({ error: 'Delete failed' }, { status: 500 });
  }
}