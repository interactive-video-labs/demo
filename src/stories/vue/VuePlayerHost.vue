<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createApp, h, type App } from 'vue';
import InteractiveVideo from '@interactive-video-labs/vue';
import '@interactive-video-labs/core/dist/style.css';

interface CueItem {
  id?: string;
  time: number;
  label?: string;
  payload: Record<string, unknown>;
}

const props = defineProps<{
  videoUrl: string;
  cues: CueItem[];
  autoplay?: boolean;
  loop?: boolean;
  onAnalyticsEvent?: (event: string, payload?: unknown) => void;
}>();

const containerRef = ref<HTMLDivElement | null>(null);
let vueApp: App | null = null;

function renderVueWrapper() {
  if (!containerRef.value) return;

  if (vueApp) {
    vueApp.unmount();
    vueApp = null;
  }

  vueApp = createApp({
    render() {
      return h(InteractiveVideo, {
        videoUrl: props.videoUrl,
        cues: props.cues,
        autoplay: props.autoplay,
        loop: props.loop,
        onAnalyticsEvent: props.onAnalyticsEvent,
      });
    },
  });

  vueApp.mount(containerRef.value);
}

onMounted(() => {
  renderVueWrapper();
});

watch(
  () => [props.videoUrl, props.cues, props.autoplay, props.loop, props.onAnalyticsEvent],
  () => {
    renderVueWrapper();
  },
  { deep: true },
);

onBeforeUnmount(() => {
  if (vueApp) {
    vueApp.unmount();
    vueApp = null;
  }
});
</script>

<template>
  <div ref="containerRef" />
</template>