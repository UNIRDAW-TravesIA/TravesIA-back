import { mockProvider } from './mock.provider.js';

const providers = {
  mock: mockProvider,
};

const providerName = process.env.LLM_PROVIDER ?? 'mock';
const provider = providers[providerName];

if (!provider) {
  throw new Error(`Proveedor de LLM desconocido: ${providerName}`);
}

export async function requestTripReply({ chat, history }) {
  const startedAt = performance.now();
  const { text, inputTokens, outputTokens } = await provider.complete({ chat, history });
  return {
    text,
    inputTokens,
    outputTokens,
    durationMs: Math.round(performance.now() - startedAt),
  };
}
