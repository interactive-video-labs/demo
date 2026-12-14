import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { InteractiveVideo } from '@interactive-video-labs/react';
import { fetchPlayerConfig, PLAYER_CONFIG_URL } from '../../utils/loadPlayerConfig';
import '../../index.css';

const meta = {
  title: 'Wrappers/React/InteractiveVideo',
  component: InteractiveVideo,
  tags: ['ai-generated'],
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    videoUrl: { control: 'text' },
    locale: {
      control: 'select',
      options: ['en', 'ta'],
    },
    debugger: { control: 'boolean' },
    cues: { control: 'object' },
    translations: { control: 'object' },
    protection: { control: 'object' },
  },
  args: {
    onAnalyticsEvent: fn((event, payload) => {
      console.log('Analytics Event:', event, payload);
    }),
  },
} satisfies Meta<typeof InteractiveVideo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FromRemoteConfigJson: Story = {
  args: {
    videoUrl: 'https://interactive-video-labs.github.io/video/sample-video/sample-video.mp4',
  },
  loaders: [
    async () => {
      const remoteConfig = await fetchPlayerConfig(PLAYER_CONFIG_URL);
      return { remoteConfig };
    },
  ],
  render: (args, { loaded: { remoteConfig } }) => {
    const mergedProtection = remoteConfig.protection
      ? {
          ...remoteConfig.protection,
          expiresAt: Date.now() + 30_000,
          onStreamTokenExpiring: async ({
            videoUrl,
            expiresAt,
          }: {
            videoUrl: string;
            expiresAt: number;
          }) => {
            const nextExpiry = Date.now() + 30_000;
            console.log('Stream token refreshed (demo):', videoUrl, new Date(expiresAt).toISOString());
            return {
              signedUrl: videoUrl,
              expiresAt: nextExpiry,
            };
          },
        }
      : undefined;

    return (
      <InteractiveVideo
        {...remoteConfig}
        {...args}
        videoUrl={args.videoUrl ?? remoteConfig.videoUrl}
        locale={args.locale ?? remoteConfig.locale ?? 'en'}
        debugger={args.debugger ?? remoteConfig.debugger ?? false}
        cues={args.cues ?? remoteConfig.cues}
        translations={args.translations ?? remoteConfig.translations}
        protection={args.protection ?? mergedProtection}
      />
    );
  },
};

export const CssCheck: Story = {
  ...FromRemoteConfigJson,
  args: {
    videoUrl: 'https://interactive-video-labs.github.io/video/sample-video/sample-video.mp4',
  },
  play: async ({ canvasElement }) => {
    const root = canvasElement.ownerDocument.documentElement;
    const accent = getComputedStyle(root).getPropertyValue('--accent').trim();

    await expect(accent).toBe('#aa3bff');
  },
};