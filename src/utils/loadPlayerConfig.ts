export const PLAYER_CONFIG_URL =
  'https://interactive-video-labs.github.io/data/ivlabs-player-config.json';

let cachedConfig: Record<string, unknown> | null = null;

export async function fetchPlayerConfig(
  url: string = PLAYER_CONFIG_URL,
): Promise<Record<string, any>> {
  if (cachedConfig) {
    return structuredClone(cachedConfig);
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch config (${response.status}): ${url}`);
  }

  const config = await response.json();
  cachedConfig = config;
  return structuredClone(config);
}