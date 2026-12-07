import { prisma } from '@/lib/prisma';
import { semester3Subjects } from '@/lib/subject';

export async function provisionDefaultSubjects(userId: string) {
  for (const subject of semester3Subjects) {
    await prisma.subject.create({
      data: {
        userId,
        code: subject.code,
        name: subject.name,
        semester: subject.semester,
        isBacklog: subject.isBacklog ?? false,
        credits: subject.credits,
        accentColor: subject.accentColor,
        units: {
          create: subject.units.map((unit) => ({
            unitNumber: unit.unitNumber,
            title: unit.title,
            youtubeEmbedUrl: unit.youtubeUrl ?? '',
            topics: {
              create: unit.topics.map((topicTitle, index) => ({
                orderIndex: index + 1,
                title: topicTitle,
                notes: '',
                completed: false,
              })),
            },
          })),
        },
      },
    });
  }
}