import { PrismaClient } from '@prisma/client';
import { semester3Subjects } from '../src/lib/subject';

const prisma = new PrismaClient();

function toEmbedUrl(url: string): string {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    const videoId = parsed.hostname.includes('youtu.be')
      ? parsed.pathname.slice(1)
      : parsed.searchParams.get('v');
    return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
  } catch {
    return url;
  }
}


async function main() {
  const user = await prisma.user.upsert({
    where: { email: 'shadan@atelier.local' },
    update: {},
    create: {
      email: 'shadan@atelier.local',
      passwordHash: 'dev-placeholder',
    },
  });

  for (const subject of semester3Subjects) {
    await prisma.subject.deleteMany({
      where: {
        userId: user.id,
        code: subject.code,
      },
    });

    await prisma.subject.create({
      data: {
        code: subject.code,
        name: subject.name,
        semester: subject.semester,
        credits: subject.credits,
        accentColor: subject.accentColor,
        userId: user.id,
        units: {
          create: subject.units.map((unit) => ({
            unitNumber: unit.unitNumber,
            title: unit.title,
            youtubeEmbedUrl: toEmbedUrl(unit.youtubeUrl),
            topics: {
              create: unit.topics.map((title, index) => ({
                orderIndex: index + 1,
                title,
              })),
            },
          })),
        },
      },
    });

    console.log(`Seeded ${subject.code}: ${subject.name}`);
  }
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });