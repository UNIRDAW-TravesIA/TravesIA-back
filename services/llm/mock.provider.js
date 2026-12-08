import { readFile } from 'node:fs/promises';

const MOCK_REPLY_URL = new URL('../../data/mock-trip-reply.json', import.meta.url);

export const mockProvider = {
  async complete() {
    const text = await readFile(MOCK_REPLY_URL, 'utf8');
    return { text, inputTokens: null, outputTokens: null };
  },
};
