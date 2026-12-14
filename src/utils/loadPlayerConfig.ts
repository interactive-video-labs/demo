export const PLAYER_CONFIG_URL =
  'https://interactive-video-labs.github.io/data/ivlabs-player-config.json';

let cachedConfig: Record<string, unknown> | null = null;

export async function fetchPlayerConfig<
  T = Record<string, unknown>,
>(
  url: string = PLAYER_CONFIG_URL,
): Promise<T> {
  if (cachedConfig) {
    return structuredClone(cachedConfig) as T;
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch config (${response.status}): ${url}`);
  }

  const config = await response.json();
  cachedConfig = config;
  return structuredClone(config) as T;
}