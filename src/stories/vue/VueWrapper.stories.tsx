import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { useEffect, useRef } from 'react';
import { createApp, h, type App } from 'vue';
import InteractiveVideo, {
  type InteractiveVideoProps,
} from '@interactive-video-labs/vue';
import { fetchPlayerConfig, PLAYER_CONFIG_URL } from '../../utils/loadPlayerConfig';

interface VueWrapperStoryArgs {
  configUrl: string;
  videoUrl?: string;
  autoplay?: boolean;
  loop?: boolean;
  locale?: string;
  debugger?: boolean;
  cues?: InteractiveVideoProps['cues'];
  translations?: InteractiveVideoProps['translations'];
  protection?: InteractiveVideoProps['protection'];
  onAnalyticsEvent: (event: string, payload?: unknown) => void;
}

type VueRemoteConfig = Partial<InteractiveVideoProps> & {
  debugger?: boolean;
};

interface VueWrapperMountProps extends VueWrapperStoryArgs {
  remoteConfig?: VueRemoteConfig;
}

function VueWrapperMount({
  remoteConfig = {},
  videoUrl,
  autoplay,
  loop,
  locale,
  debugger: debugMode,
  cues,
  translations,
  protection,
  onAnalyticsEvent,
}: VueWrapperMountProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const appRef = useRef<App | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const resolvedVideoUrl = videoUrl ?? remoteConfig.videoUrl;
    if (!resolvedVideoUrl) {
      throw new Error('Vue player requires a videoUrl');
    }

    const mergedProtection = protection ?? remoteConfig.protection;

    const props = {
      ...remoteConfig,
      videoUrl: resolvedVideoUrl,
      autoplay: autoplay ?? remoteConfig.autoplay ?? false,
      loop: loop ?? remoteConfig.loop ?? false,
      locale: locale ?? remoteConfig.locale ?? 'en',
      debugger: debugMode ?? remoteConfig.debugger ?? false,
      cues: cues ?? remoteConfig.cues ?? [],
      translations: translations ?? remoteConfig.translations ?? {},
      ...(mergedProtection ? { protection: mergedProtection } : {}),
      onAnalyticsEvent,
    };

    const app = createApp({
      render() {
        return h(InteractiveVideo, props);
      },
    });

    app.mount(el);
    appRef.current = app;

    return () => {
      app.unmount();
      appRef.current = null;
    };
  }, [
    remoteConfig,
    videoUrl,
    autoplay,
    loop,
    locale,
    debugMode,
    cues,
    translations,
    protection,
    onAnalyticsEvent,
  ]);

  return <div ref={hostRef} />;
}

const meta: Meta<VueWrapperStoryArgs> = {
  title: 'Wrappers/Vue/InteractiveVideo',
  component: VueWrapperMount,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    configUrl: { control: 'text' },
    videoUrl: { control: 'text' },
    autoplay: { control: 'boolean' },
    loop: { control: 'boolean' },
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
    configUrl: PLAYER_CONFIG_URL,
    onAnalyticsEvent: fn((event: string, payload?: unknown) => {
      console.log('[Vue Wrapper Analytics]', event, payload);
    }),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const FromRemoteConfig: Story = {
  loaders: [
    async ({ args }) => {
      const remoteConfig = await fetchPlayerConfig<VueRemoteConfig>(
        args.configUrl || PLAYER_CONFIG_URL,
      );
      return { remoteConfig };
    },
  ],
  render: (args, { loaded: { remoteConfig } }) => (
    <VueWrapperMount {...args} remoteConfig={remoteConfig} />
  ),
};

export const CompositionApiCuesOverride: Story = {
  loaders: [
    async ({ args }) => {
      const remoteConfig = await fetchPlayerConfig<VueRemoteConfig>(
        args.configUrl || PLAYER_CONFIG_URL,
      );
      return { remoteConfig };
    },
  ],
  args: {
    locale: 'ta',
    cues: [
      {
        id: 'vue-timed-note',
        time: 5,
        label: 'Timed Note',
        payload: {
          type: 'text',
          content: 'Timed message from @interactive-video-labs/vue!',
        },
      },
      {
        id: 'vue-quick-quiz',
        time: 12,
        label: 'Quiz Prompt',
        payload: {
          interaction: {
            type: 'choice',
            title: 'Vue 3 Check',
            question: 'Which core engine powers @interactive-video-labs/vue?',
            options: ['@interactive-video-labs/core', 'video.js'],
            correctAnswer: '@interactive-video-labs/core',
          },
        },
      },
    ],
  },
  render: (args, { loaded: { remoteConfig } }) => (
    <VueWrapperMount {...args} remoteConfig={remoteConfig} />
  ),
};