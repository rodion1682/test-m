<script setup>
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { PackContentCheckIcon } from '@/components/icons'

defineProps({ items: { type: Array, required: true } })
</script>

<template>
  <section class="pack-contents">
    <h3>{{ $t('product_modal_contents_title') }}</h3>
    <ul role="list">
      <li v-for="item in items" :key="item.id">
        <span class="pack-check">
          <SvgIcon :icon="PackContentCheckIcon" class="size-3" inherit-color />
        </span>
        <span>
          {{ item.title }}{{ item.quantity > 1 ? ' ×' + item.quantity : '' }}
        </span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.pack-contents {
  border-radius: 16px;
  padding: 16px 18px;
  background: var(--bh-bg);
}
.pack-contents h3 {
  margin-bottom: 10px;
  color: var(--bh-subtle);
  font-size: 13px;
  font-weight: 700;
  line-height: 21px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.pack-contents ul {
  display: grid;
  gap: 10px;
}
.pack-contents li {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  font-size: 15px;
  line-height: 24px;
}
.pack-check {
  display: grid;
  height: 20px;
  place-items: center;
  border-radius: 6px;
  background: rgb(255 181 71 / 16%);
  color: var(--bh-accent);
}
</style>
