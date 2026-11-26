<script setup>
import campsite from '@/assets/images/blockhaven/lore-warden.jpg'

defineProps({ supportEmail: { type: String, default: '' } })
</script>

<template>
  <div class="contact-art">
    <img :src="campsite" alt="" width="774" height="1024" />
    <div v-if="supportEmail" class="support-address">
      <p>{{ $t('blockhaven_admin_email') }}</p>
      <a :href="`mailto:${supportEmail}`">{{ supportEmail }}</a>
    </div>
  </div>
</template>

<style scoped>
.contact-art {
  position: relative;
  min-height: 125px;
  isolation: isolate;
}
.contact-art > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: absolute;
  z-index: -2;
}
.contact-art::before {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(transparent 30%, #0c0a1d);
  content: '';
}
.support-address {
  position: absolute;
  inset: auto 64px 12px 20px;
  overflow-wrap: anywhere;
}
.support-address p {
  color: var(--bh-link);
}
.support-address a {
  color: var(--bh-accent);
  font-size: 16px;
  font-weight: 700;
  line-height: 1.5;
}
@media (width > 700px) {
  .contact-art {
    min-height: 600px;
  }

  .support-address {
    inset: auto 28px 28px;
  }

  .support-address p {
    margin-bottom: 8px;
  }

  .support-address a {
    font-size: 19px;
  }
}
</style>
