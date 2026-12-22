const axios = require('axios');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getPic = async (url) => {
  const response = await axios.get(url, {
    responseType: 'arraybuffer',
    headers: {
      Referer: 'https://www.douban.com/',
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
  });

  // 转换为 Buffer
  const imageBuffer = Buffer.from(response.data);
  const contentType = response.headers['content-type'];

  return {
    mimeType: contentType,
    data: imageBuffer,
  };
};

const getRecentMoviePic = async (moiveId) => {
  const movie = await prisma.movie_list.findUnique({
    where: {
      movie_id: BigInt(moiveId),
    },
    select: {
      movie_id: true,
      image_large: true,
    },
  });

  if (!movie || !movie.image_large) {
    return;
  }

  const pic = await getPic(movie.image_large);
  const posterData = {
    image_data: pic.data,
    content_type: pic.mimeType || 'image/jpeg',
    file_size: BigInt(pic.data.length),
    source_url: movie.image_large,
  };

  await prisma.movie_poster.upsert({
    where: {
      movie_id: movie.movie_id,
    },
    update: posterData,
    create: {
      movie_id: movie.movie_id,
      ...posterData,
    },
  });
};

export default async function handler(request, response) {
  response.setHeader('Access-Control-Allow-Origin', '*');
  try {
    await getRecentMoviePic(request.query.moiveId);
    return response.status(200).json({
      body: {
        success: true,
      },
    });
  } catch (error) {
    console.error(error);
    return response.status(500).json({ error: 'Failed to sync movie picture' });
  }
}