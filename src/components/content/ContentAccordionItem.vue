<script setup>
import { ref, useId, watch } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { QuantityDecreaseIcon, QuantityIncreaseIcon } from '@/components/icons'

const props = defineProps({
  title: { type: String, required: true },
  expanded: Boolean,
})

defineEmits(['toggle'])

const panelId = useId()
const triggerId = useId()
const trigger = ref(null)
const panel = ref(null)

watch(
  () => props.expanded,
  expanded => {
    if (!expanded && panel.value?.contains(document.activeElement))
      trigger.value?.focus()
  },
)
</script>

<template>
  <article class="accordion-item" :class="{ expanded }">
    <h2 class="rounded-[inherit]">
      <BaseButton
        :id="triggerId"
        ref="trigger"
        variant="plain"
        class="accordion-trigger"
        :aria-expanded="expanded"
        :aria-controls="panelId"
        @click="$emit('toggle')"
      >
        <slot name="prefix" />
        <span>{{ title }}</span>
        <span class="accordion-icon">
          <SvgIcon
            :icon="expanded ? QuantityDecreaseIcon : QuantityIncreaseIcon"
            class="size-6"
            inherit-color
          />
        </span>
      </BaseButton>
    </h2>
    <div
      :id="panelId"
      ref="panel"
      :aria-labelledby="triggerId"
      :aria-hidden="expanded ? null : 'true'"
      :inert="expanded ? null : ''"
      class="accordion-panel"
      role="region"
    >
      <div class="min-h-0 overflow-hidden">
        <div class="accordion-panel-content">
          <slot />
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.accordion-item {
  border: 1px solid rgb(255 255 255 / 7%);
  border-radius: var(--accordion-radius, 18px);
  background: var(--bh-panel);
}

.accordion-item.expanded {
  border-color: rgb(255 181 71 / 35%);
}

.accordion-trigger {
  display: flex;
  align-items: center;
  gap: var(--accordion-trigger-gap, 12px);
  width: 100%;
  min-height: var(--accordion-trigger-height, 64px);
  padding: 12px var(--accordion-padding, 16px);
  border-radius: inherit;
  color: var(--bh-text);
  font-size: var(--accordion-title-size, 18px);
  font-weight: 600;
  text-align: start;
}

.accordion-trigger[aria-expanded='true'] {
  color: var(--bh-accent);
}

.accordion-trigger:focus-visible {
  outline-offset: -3px;
}

.accordion-icon {
  display: grid;
  flex: none;
  width: 38px;
  height: 38px;
  margin-inline-start: auto;
  place-items: center;
  border-radius: 10px;
  background: #1e1a3b;
  color: var(--bh-accent);
}

.accordion-panel {
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
}

.expanded .accordion-panel {
  grid-template-rows: 1fr;
  visibility: visible;
}

.accordion-panel-content {
  padding: 0 var(--accordion-padding, 16px) var(--accordion-padding, 16px);
}

@media (prefers-reduced-motion: no-preference) {
  .accordion-panel {
    transition:
      grid-template-rows 500ms ease,
      visibility 0s linear 500ms;
  }

  .expanded .accordion-panel {
    transition-delay: 0s;
  }
}

@media (min-width: 960px) {
  .accordion-trigger {
    min-height: var(--accordion-trigger-height, 76px);
  }

  .accordion-trigger,
  .accordion-panel-content {
    --accordion-padding: var(--accordion-desktop-padding, 22px);
  }
}
</style>
