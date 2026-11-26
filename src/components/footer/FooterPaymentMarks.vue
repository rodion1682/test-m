<script setup>
import { useSettingsStore } from '@/stores/preferences/settings'

const settings = useSettingsStore()
</script>

<template>
  <div class="payment-marks">
    <template v-if="settings.hasManagedFooterImages">
      <img
        v-for="image in settings.footerImages"
        :key="image.url"
        :src="image.url"
        alt=""
        :style="{
          maxHeight: image.height ? `${image.height}px` : '33px',
        }"
      />
    </template>
    <template v-else><span>VISA</span><span>Mastercard</span></template>
  </div>
</template>

<style scoped>
.payment-marks {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.payment-marks span {
  border-radius: 8px;
  padding: 6px 12px;
  background: rgb(255 255 255 / 6%);
  color: var(--bh-text);
  font-size: 13px;
  font-weight: 600;
}

@media (width > 700px) {
  .payment-marks {
    margin-inline-start: auto;
  }
}
</style>
