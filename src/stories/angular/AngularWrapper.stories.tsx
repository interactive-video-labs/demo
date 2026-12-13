import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { useEffect, useId, useRef } from 'react';
import { fetchPlayerConfig, PLAYER_CONFIG_URL } from '../../utils/loadPlayerConfig';

interface AngularWrapperStoryArgs {
  configUrl: string;
  videoUrl?: string;
  autoplay?: boolean;
  loop?: boolean;
  locale?: string;
  targetElementId?: string;
  decisionAdapterType?: 'memory' | 'localStorage';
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

interface AngularWrapperMountProps extends AngularWrapperStoryArgs {
  remoteConfig?: Record<string, any>;
}

/**
 * Thin host container for `@interactive-video-labs/angular` (`iv-interactive-video`)
 * so Angular's compiler/zone requirements stay isolated inside the React/Vite Storybook.
 */
function AngularWrapperMount({
  remoteConfig = {},
  videoUrl,
  autoplay,
  loop,
  locale,
  targetElementId,
  decisionAdapterType,
  cues,
  translations,
  protection,
  onAnalyticsEvent,
}: AngularWrapperMountProps) {
  const reactId = useId().replace(/:/g, '');
  const hostRef = useRef<HTMLDivElement | null>(null);
  const resolvedTargetId = targetElementId || `iv-angular-target-${reactId}`;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const mergedConfig: Record<string, unknown> = {
      ...remoteConfig,
      videoUrl: videoUrl ?? remoteConfig.videoUrl,
      autoplay: autoplay ?? remoteConfig.autoplay ?? false,
      loop: loop ?? remoteConfig.loop ?? false,
      locale: locale ?? remoteConfig.locale ?? 'en',
      cues: cues ?? remoteConfig.cues ?? [],
      translations: translations ?? remoteConfig.translations ?? {},
      ...(decisionAdapterType || remoteConfig.decisionAdapterType
        ? { decisionAdapterType: decisionAdapterType ?? remoteConfig.decisionAdapterType }
        : {}),
      ...(protection ?? remoteConfig.protection
        ? { protection: protection ?? remoteConfig.protection }
        : {}),
    };

    const element = document.createElement('iv-interactive-video') as HTMLElement & {
      videoUrl?: string;
      cues?: unknown;
      translations?: unknown;
      autoplay?: boolean;
      loop?: boolean;
      locale?: string;
      targetElementId?: string;
      decisionAdapterType?: string;
      protection?: unknown;
    };

    element.videoUrl = String(mergedConfig.videoUrl ?? '');
    element.cues = mergedConfig.cues;
    element.translations = mergedConfig.translations;
    element.autoplay = Boolean(mergedConfig.autoplay);
    element.loop = Boolean(mergedConfig.loop);
    element.locale = String(mergedConfig.locale ?? 'en');
    element.targetElementId = resolvedTargetId;

    if (mergedConfig.decisionAdapterType) {
      element.decisionAdapterType = String(mergedConfig.decisionAdapterType);
    }
    if (mergedConfig.protection) {
      element.protection = mergedConfig.protection;
    }

    const handleAnalyticsOutput = (e: Event) => {
      const customEvent = e as CustomEvent<unknown>;
      onAnalyticsEvent('analyticsEvent', customEvent.detail);
    };

    element.addEventListener('analyticsEvent', handleAnalyticsOutput);
    container.replaceChildren(element);

    // Dynamically import Angular bootstrap only when rendering this story
    let cancelled = false;
    void (async () => {
      try {
        await import('@interactive-video-labs/angular');
        if (!cancelled) {
          onAnalyticsEvent('ANGULAR_HOST_READY', {
            targetElementId: resolvedTargetId,
            inputs: mergedConfig,
          });
        }
      } catch (err) {
        if (!cancelled) {
          onAnalyticsEvent('ANGULAR_HOST_ERROR', {
            message: err instanceof Error ? err.message : String(err),
          });
        }
      }
    })();

    return () => {
      cancelled = true;
      element.removeEventListener('analyticsEvent', handleAnalyticsOutput);
      container.replaceChildren();
    };
  }, [
    remoteConfig,
    videoUrl,
    autoplay,
    loop,
    locale,
    targetElementId,
    resolvedTargetId,
    decisionAdapterType,
    cues,
    translations,
    protection,
    onAnalyticsEvent,
  ]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div
        id={resolvedTargetId}
        style={{ width: '100%', minHeight: '360px' }}
      />
      <div ref={hostRef} />
    </div>
  );
}

const meta: Meta<AngularWrapperStoryArgs> = {
  title: 'Wrappers/Angular/InteractiveVideo',
  component: AngularWrapperMount,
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
    decisionAdapterType: {
      control: 'select',
      options: ['memory', 'localStorage'],
    },
    targetElementId: { control: 'text' },
    cues: { control: 'object' },
    translations: { control: 'object' },
    protection: { control: 'object' },
  },
  args: {
    configUrl: PLAYER_CONFIG_URL,
    onAnalyticsEvent: fn((event: string, payload?: unknown) => {
      console.log('[Angular Wrapper Analytics]', event, payload);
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
    <AngularWrapperMount {...args} remoteConfig={remoteConfig} />
  ),
};

export const ExternalTargetAndAdapterInputs: Story = {
  loaders: [
    async ({ args }) => {
      const remoteConfig = await fetchPlayerConfig(args.configUrl || PLAYER_CONFIG_URL);
      return { remoteConfig };
    },
  ],
  args: {
    locale: 'en',
    decisionAdapterType: 'localStorage',
    cues: [
      {
        id: 'angular-choice-cue',
        time: 5,
        label: 'Angular @Input() Cue',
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
    ],
  },
  render: (args, { loaded: { remoteConfig } }) => (
    <AngularWrapperMount {...args} remoteConfig={remoteConfig} />
  ),
};