import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';

type QueuedProgress =
  | { kind: 'story'; profileId: number; prophetId: number; token?: string | null; createdAt: string }
  | { kind: 'quiz'; profileId: number; prophetId: number; quizScore: number; token?: string | null; createdAt: string };

type QueueProgressInput =
  | { kind: 'story'; profileId: number; prophetId: number; token?: string | null }
  | { kind: 'quiz'; profileId: number; prophetId: number; quizScore: number; token?: string | null };

const queueKey = 'qisas.v4.progressQueue';

async function readQueue(): Promise<QueuedProgress[]> {
  const raw = await AsyncStorage.getItem(queueKey);
  return raw ? (JSON.parse(raw) as QueuedProgress[]) : [];
}

function sameProgress(a: QueuedProgress, b: QueuedProgress) {
  if (a.kind !== b.kind || a.profileId !== b.profileId || a.prophetId !== b.prophetId) return false;
  return a.kind === 'story' || ('quizScore' in a && 'quizScore' in b && a.quizScore === b.quizScore);
}

async function writeQueue(items: QueuedProgress[]) {
  await AsyncStorage.setItem(queueKey, JSON.stringify(items.slice(-50)));
}

export async function queueProgress(item: QueueProgressInput) {
  const nextItem = { ...item, createdAt: new Date().toISOString() } as QueuedProgress;
  const current = await readQueue();
  if (current.some((queued) => sameProgress(queued, nextItem))) return;
  await writeQueue([...current, nextItem]);
}

export async function flushProgressQueue() {
  const current = await readQueue();
  if (!current.length) return 0;

  const remaining: QueuedProgress[] = [];
  let synced = 0;

  for (const item of current) {
    try {
      if (item.kind === 'story') {
        await api.completeStory(item.profileId, item.prophetId, item.token);
      } else {
        await api.completeQuiz(item.profileId, item.prophetId, item.quizScore, item.token);
      }
      synced += 1;
    } catch {
      remaining.push(item);
    }
  }

  await writeQueue(remaining);
  return synced;
}
