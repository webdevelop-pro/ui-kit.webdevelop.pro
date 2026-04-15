<script setup lang="ts">
import {
  VAccordion,
  VAccordionContent,
  VAccordionItem,
  VAccordionTrigger,
} from '@ui-kit/src/components/Base/VAccordion'
</script>

<template>
  <div class="w-full max-w-xl">
    <VAccordion
      type="single"
      collapsible
      default-value="overview"
      class="w-full"
    >
      <VAccordionItem value="overview">
        <VAccordionTrigger>
          What is included?
        </VAccordionTrigger>
        <VAccordionContent>
          <p>
            Webdevelop base primitives with project-ready defaults and consistent spacing.
          </p>
        </VAccordionContent>
      </VAccordionItem>
      <VAccordionItem value="usage">
        <VAccordionTrigger>
          How do we use it?
        </VAccordionTrigger>
        <VAccordionContent>
          <p>
            Compose the primitive with your product markup and keep styling close to the design system.
          </p>
        </VAccordionContent>
      </VAccordionItem>
      <VAccordionItem value="support">
        <VAccordionTrigger>
          Is it customizable?
        </VAccordionTrigger>
        <VAccordionContent>
          <p>
            Yes. These wrappers are intentionally small so the product layer can keep ownership of the UI.
          </p>
        </VAccordionContent>
      </VAccordionItem>
    </VAccordion>
  </div>
</template>
