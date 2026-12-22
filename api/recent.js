const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const splitList = (value) => {
  if (!value) {
    return [];
  }
  return value
    .split(/[,，/]/)
    .map((item) => item.trim())
    .filter(Boolean);
};

const formatMovie = (movie) => ({
  id: movie.id.toString(),
  moiveId: Number(movie.movie_id),
  title: movie.title,
  rating: movie.rating === null || movie.rating === undefined ? 0 : Number(movie.rating),
  movieYear: movie.movie_year,
  country: splitList(movie.countries),
  directors: splitList(movie.directors),
  casts: splitList(movie.casts),
  genres: splitList(movie.genres),
  url: movie.url,
  imageLarge: movie.image_large,
  summary: movie.summary || '',
  movieType: movie.movie_type,
  gmtCreated: movie.update_time,
  gmtModified: movie.update_time,
});

const getRecentMovies = async () => {
  const films = await prisma.movie_list.findMany({
    where: {
      movie_type: 'RECENT',
    },
    orderBy: [
      {
        movie_year: 'desc',
      },
      {
        rating: 'desc',
      },
    ],
    select: {
      id: true,
      movie_id: true,
      title: true,
      rating: true,
      movie_year: true,
      countries: true,
      directors: true,
      casts: true,
      genres: true,
      url: true,
      image_large: true,
      summary: true,
      movie_type: true,
      update_time: true,
    },
  });
  return films.map(formatMovie);
};

export default async function handler(request, response) {
  try {
    const filmList = await getRecentMovies();
    response.setHeader('Access-Control-Allow-Origin', '*');
    return response.status(200).json({
      body: filmList,
    });
  } catch (error) {
    console.error(error);
    response.setHeader('Access-Control-Allow-Origin', '*');
    return response.status(500).json({ error: 'Failed to fetch movies' });
  }
}