<script lang="ts">
  import InteractiveVideo, {
    type InteractiveVideoProps,
  } from '@interactive-video-labs/svelte';

  let { options }: { options: InteractiveVideoProps } = $props();
</script>

<div use:InteractiveVideo={options}></div>
