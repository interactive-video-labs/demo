import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { useEffect, useId, useRef } from 'react';
import type {
  ApplicationRef,
  ChangeDetectorRef,
} from '@angular/core';
import type { InteractiveVideoComponent } from '@interactive-video-labs/angular';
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
  remoteConfig?: Record<string, unknown>;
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

    let appRef: ApplicationRef | null = null;
    let component: InteractiveVideoComponent | null = null;
    let unsubscribeAnalytics: (() => void) | null = null;
    let cancelled = false;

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

    container.replaceChildren();

    void (async () => {
      try {
        await import('@angular/compiler');
        const [
          { createApplication },
          { NgZone },
          { InteractiveVideoComponent },
        ] = await Promise.all([
          import('@angular/platform-browser'),
          import('@angular/core'),
          import('@interactive-video-labs/angular'),
        ]);

        if (cancelled) return;

        appRef = await createApplication();
        if (cancelled) {
          appRef.destroy();
          return;
        }

        const ngZone = appRef.injector.get(NgZone);
        const changeDetectorRef: ChangeDetectorRef = {
          markForCheck: () => undefined,
          detach: () => undefined,
          detectChanges: () => undefined,
          reattach: () => undefined,
        };
        component = new InteractiveVideoComponent(
          ngZone,
          changeDetectorRef,
        );

        component.videoUrl = String(mergedConfig.videoUrl ?? '');
        component.cues = mergedConfig.cues as InteractiveVideoComponent['cues'];
        component.translations =
          mergedConfig.translations as InteractiveVideoComponent['translations'];
        component.autoplay = Boolean(mergedConfig.autoplay);
        component.loop = Boolean(mergedConfig.loop);
        component.locale = String(mergedConfig.locale ?? 'en');
        component.targetElementId = resolvedTargetId;

        if (mergedConfig.decisionAdapterType) {
          component.decisionAdapterType =
            String(mergedConfig.decisionAdapterType) as
              InteractiveVideoComponent['decisionAdapterType'];
        }
        if (mergedConfig.protection) {
          component.protection =
            mergedConfig.protection as InteractiveVideoComponent['protection'];
        }

        const analyticsSubscription =
          component.analyticsEvent.subscribe(
            ([event, payload]) => onAnalyticsEvent(event, payload),
          );
        unsubscribeAnalytics = () => analyticsSubscription.unsubscribe();

        component.ngAfterViewInit();

        onAnalyticsEvent('ANGULAR_HOST_READY', {
          targetElementId: resolvedTargetId,
          inputs: mergedConfig,
        });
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
      unsubscribeAnalytics?.();
      component?.ngOnDestroy();
      appRef?.destroy();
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
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const video = canvasElement.ownerDocument.querySelector<HTMLVideoElement>(
        '.ivl-player-container video',
      );

      expect(video).toBeTruthy();
      expect(video?.src).toBeTruthy();
      expect(video?.controls).toBe(true);
    });
  },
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

