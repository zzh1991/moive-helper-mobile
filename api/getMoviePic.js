const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

export default async function handler(request, response) {
  const moiveId = Number(request.query.moiveId);
  response.setHeader('Access-Control-Allow-Origin', '*');

  if (!Number.isInteger(moiveId)) {
    return response.status(400).json({ error: 'Invalid movie id' });
  }

  try {
    const poster = await prisma.movie_poster.findUnique({
      where: {
        movie_id: BigInt(moiveId),
      },
      select: {
        image_data: true,
        content_type: true,
      },
    });

    if (!poster || !poster.image_data) {
      return response.status(404).json({ error: 'Image not found' });
    }

    response.setHeader('Content-Type', poster.content_type || 'image/jpeg');
    // HTTP 缓存：图片不常变化，缓存 1 年（海报基本不变）
    response.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
    return response.status(200).send(Buffer.from(poster.image_data));
  } catch (error) {
    console.error(error);
    return response.status(500).json({ error: 'Failed to fetch image' });
  }
}