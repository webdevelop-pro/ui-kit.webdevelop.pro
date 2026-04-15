<script setup lang="ts">
import VBadge from '@ui-kit/src/components/Base/VBadge/VBadge.vue'
</script>

<template>
  <div class="flex flex-col items-start gap-3">
    <div class="flex flex-wrap gap-2">
      <VBadge>Default</VBadge>
      <VBadge color="primary">
        Primary
      </VBadge>
      <VBadge color="secondary">
        Secondary
      </VBadge>
      <VBadge color="red">
        Alert
      </VBadge>
    </div>

    <div class="flex flex-wrap gap-2 items-center">
      <VBadge color="yellow-light">
        Draft
      </VBadge>
      <VBadge color="purple-light">
        Review
      </VBadge>
      <VBadge color="secondary-light">
        Team
      </VBadge>
      <VBadge size="small" color="primary">
        12 new
      </VBadge>
    </div>
  </div>
</template>
