<script setup lang="ts">
import {
  VStepper,
  VStepperDescription,
  VStepperIndicator,
  VStepperItem,
  VStepperSeparator,
  VStepperTitle,
  VStepperTrigger,
} from '@ui-kit/src/components/Base/VStepper'

const steps = [
  {
    description: 'Choose the product scope',
    step: 1,
    title: 'Brief',
  },
  {
    description: 'Confirm the visual language',
    step: 2,
    title: 'Design',
  },
  {
    description: 'Ship the documented component',
    step: 3,
    title: 'Release',
  },
]
</script>

<template>
  <VStepper class="flex w-full max-w-2xl items-start gap-4">
    <VStepperItem
      v-for="item in steps"
      :key="item.step"
      :step="item.step"
      class="flex w-full flex-col items-center gap-3"
    >
      <VStepperTrigger>
        <VStepperIndicator>
          {{ item.step }}
        </VStepperIndicator>
      </VStepperTrigger>

      <VStepperSeparator v-if="item.step !== steps[steps.length - 1]?.step" />

      <div class="flex flex-col items-center gap-1 text-center">
        <VStepperTitle>
          {{ item.title }}
        </VStepperTitle>
        <VStepperDescription>
          {{ item.description }}
        </VStepperDescription>
      </div>
    </VStepperItem>
  </VStepper>
</template>
