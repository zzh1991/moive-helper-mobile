const axios = require('axios');
const htmlparser2 = require('htmlparser2');
const CSSselect = require('css-select');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getMovieDetail = async (movieId) => {
  const data = await axios.get(`https://movie.douban.com/subject/${movieId}`, {
    responseType: 'text',
  });
  const dom = htmlparser2.parseDocument(data.data);
  const summaryElement = CSSselect.selectOne('#link-report-intra', dom);
  const spanList = CSSselect.selectOne('span', summaryElement);
  const children = spanList.children;

  let summary = '';
  for (const item of children) {
    if (item.data === undefined) {
      continue;
    }
    summary = summary.concat(item.data.replace(/^\s\s*/, '').replace(/\s\s*$/, ''));
  }
  if (summary === '') {
    return;
  }

  await prisma.movie_list.update({
    where: {
      movie_id: BigInt(movieId),
    },
    data: {
      summary: summary,
      movie_type: 'RECENT',
    },
  });
  return summary;
};

export default async function handler(request, response) {
  response.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const summary = await getMovieDetail(request.query.movieId);
    return response.status(200).json({
      summary: summary,
    });
  } catch (error) {
    console.error(error);
    return response.status(500).json({ error: 'Failed to fetch movie detail' });
  }
}