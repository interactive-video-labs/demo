import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { useEffect, useRef } from 'react';
import { mount, unmount } from 'svelte';
import type { InteractiveVideoProps } from '@interactive-video-labs/svelte';
import SvelteWrapperHost from './SvelteWrapperHost.svelte';
import { fetchPlayerConfig, PLAYER_CONFIG_URL } from '../../utils/loadPlayerConfig';

interface SvelteWrapperStoryArgs {
  configUrl: string;
  videoUrl?: string;
  autoplay?: boolean;
  loop?: boolean;
  locale?: string;
  debugger?: boolean;
  cues?: Array<{
    id?: string;
    time?: number;
    label?: string;
    source?: string;
    subtitleText?: string;
    payload: Record<string, unknown>;
  }>;
  translations?: Record<string, Record<string, string>>;
  protection?: Record<string, unknown>;
  onAnalyticsEvent: (event: string, payload?: unknown) => void;
}

interface SvelteWrapperMountProps extends SvelteWrapperStoryArgs {
  remoteConfig?: Record<string, unknown>;
}

function SvelteWrapperMount({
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
}: SvelteWrapperMountProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const mergedProtection = protection ?? remoteConfig.protection;

    const options: InteractiveVideoProps = {
      ...remoteConfig,
      videoUrl: videoUrl ?? remoteConfig.videoUrl,
      autoplay: autoplay ?? remoteConfig.autoplay ?? false,
      loop: loop ?? remoteConfig.loop ?? false,
      locale: locale ?? remoteConfig.locale ?? 'en',
      debugger: debugMode ?? remoteConfig.debugger ?? false,
      cues: cues ?? remoteConfig.cues ?? [],
      translations: translations ?? remoteConfig.translations ?? {},
      ...(mergedProtection ? { protection: mergedProtection } : {}),
      onAnalyticsEvent: (event, payload) => {
        onAnalyticsEvent(event, payload);
      },
    } as InteractiveVideoProps;

    const handleAnalytics = (e: Event) => {
      const customEvent = e as CustomEvent<{ event?: string; payload?: unknown }>;
      if (customEvent.detail?.event) {
        onAnalyticsEvent(customEvent.detail.event, customEvent.detail.payload);
      }
    };

    el.addEventListener('analyticsEvent', handleAnalytics);
    const component = mount(SvelteWrapperHost, {
      target: el,
      props: { options },
    });

    return () => {
      el.removeEventListener('analyticsEvent', handleAnalytics);
      void unmount(component);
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

const meta: Meta<SvelteWrapperStoryArgs> = {
  title: 'Wrappers/Svelte/InteractiveVideo',
  component: SvelteWrapperMount,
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
      console.log('[Svelte Wrapper Analytics]', event, payload);
    }),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const FromRemoteConfig: Story = {
  loaders: [
    async ({ args }) => {
      const remoteConfig = await fetchPlayerConfig(args.configUrl || PLAYER_CONFIG_URL);
      return { remoteConfig };
    },
  ],
  render: (args, { loaded: { remoteConfig } }) => (
    <SvelteWrapperMount {...args} remoteConfig={remoteConfig} />
  ),
};

export const ReactiveCuesOverride: Story = {
  loaders: [
    async ({ args }) => {
      const remoteConfig = await fetchPlayerConfig(args.configUrl || PLAYER_CONFIG_URL);
      return { remoteConfig };
    },
  ],
  args: {
    locale: 'ta',
    cues: [
      {
        id: 'svelte-checkpoint-1',
        time: 4,
        label: 'Checkpoint 1',
        payload: {
          interaction: {
            type: 'choice',
            title: 'Quick Question',
            description: 'Please select the correct answer.',
            question: 'What is 2+2?',
            options: ['3', '4', '5'],
            correctAnswer: '4',
          },
        },
      },
      {
        id: 'svelte-checkpoint-2',
        time: 9,
        label: 'Checkpoint 2',
        payload: {
          type: 'note',
          message: 'Reactive cue updates work across Svelte and SvelteKit.',
        },
      },
    ],
  },
  render: (args, { loaded: { remoteConfig } }) => (
    <SvelteWrapperMount {...args} remoteConfig={remoteConfig} />
  ),
};