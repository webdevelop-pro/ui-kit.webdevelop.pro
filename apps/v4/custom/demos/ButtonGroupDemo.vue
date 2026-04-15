<script setup lang="ts">
import VButton from '@ui-kit/src/components/Base/VButton/VButton.vue'
</script>

<template>
  <div class="flex flex-col items-start gap-4">
    <div class="inline-flex gap-0">
      <VButton squared variant="outlined">
        Back
      </VButton>
      <VButton squared>
        Continue
      </VButton>
    </div>

    <div class="inline-flex gap-0">
      <VButton squared variant="outlined" size="small">
        Archive
      </VButton>
      <VButton squared variant="outlined" size="small">
        Share
      </VButton>
      <VButton squared size="small">
        Publish
      </VButton>
    </div>
  </div>
</template>
