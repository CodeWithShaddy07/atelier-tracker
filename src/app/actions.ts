'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';

function normalizeYouTubeEmbed(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  try {
    const url = new URL(trimmed);

    // Already an embed URL
    if (url.pathname.startsWith('/embed/')) {
      return trimmed;
    }

    // Standard watch URL: youtube.com/watch?v=ID or playlist
    if (url.hostname.includes('youtube.com')) {
      const listId = url.searchParams.get('list');
      const videoId = url.searchParams.get('v');
      if (videoId && listId) {
        return `https://www.youtube.com/embed/${videoId}?list=${listId}`;
      }
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
      if (listId) {
        return `https://www.youtube.com/embed/videoseries?list=${listId}`;
      }
      if (url.pathname.startsWith('/shorts/')) {
        const shortId = url.pathname.split('/shorts/')[1]?.split('/')[0];
        if (shortId) return `https://www.youtube.com/embed/${shortId}`;
      }
    }

    // Short share link: youtu.be/ID
    if (url.hostname === 'youtu.be') {
      const videoId = url.pathname.slice(1).split('/')[0];
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
    }
  } catch {
    // Fallback if user pasted raw text
  }

  return trimmed;
}

export async function updateTopicState(
  topicId: string,
  completed: boolean,
  notes: string,
  resourceUrl: string | null,
  subjectCode: string
) {
  await prisma.topic.update({
    where: { id: topicId },
    data: {
      completed,
      notes,
      resourceUrl: resourceUrl?.trim() ? resourceUrl.trim() : null,
    },
  });

  revalidatePath('/');
  revalidatePath(`/subject/${encodeURIComponent(subjectCode)}`);
}

export async function updateUnitLectureUrl(
  unitId: string,
  rawYoutubeUrl: string,
  subjectCode: string
) {
  const embedUrl = normalizeYouTubeEmbed(rawYoutubeUrl);

  await prisma.unit.update({
    where: { id: unitId },
    data: { youtubeEmbedUrl: embedUrl },
  });

  revalidatePath('/');
  revalidatePath(`/subject/${encodeURIComponent(subjectCode)}`);
  return embedUrl;
}