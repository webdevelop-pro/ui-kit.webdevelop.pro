<script setup lang="ts">
import {
  VCard,
  VCardContent,
} from '@ui-kit/src/components/Base/VCard'
import {
  VCarousel,
  VCarouselContent,
  VCarouselItem,
  VCarouselNext,
  VCarouselPrevious,
} from '@ui-kit/src/components/Base/VCarousel'
</script>

<template>
  <VCarousel class="w-full max-w-xs">
    <VCarouselContent class="-ml-2">
      <VCarouselItem v-for="slide in 5" :key="slide" class="basis-1/2 pl-2">
        <VCard variant="secondary">
          <VCardContent class="flex aspect-square items-center justify-center p-6">
            <span>{{ slide }}</span>
          </VCardContent>
        </VCard>
      </VCarouselItem>
    </VCarouselContent>
    <VCarouselPrevious />
    <VCarouselNext />
  </VCarousel>
</template>
