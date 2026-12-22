const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const allFilms = await prisma.movie_list.findMany({
    where: {
      movie_type: 'RECENT',
    },
    orderBy: {
      rating: 'desc',
    },
  });
  console.log(allFilms);
}

// main()
//   .then(async () => {
//     await prisma.$disconnect()
//   })
//   .catch(async (e) => {
//     console.error(e)
//     await prisma.$disconnect()
//     process.exit(1)
//   })

export default async function handler(request, response) {
  response.status(200).end('');
}