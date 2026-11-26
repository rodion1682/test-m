<script setup>
import island from '@/assets/images/blockhaven-hero/floating-island.webp'
import pickaxe from '@/assets/images/blockhaven-hero/pickaxe.webp'
import sword from '@/assets/images/blockhaven-hero/sword.webp'
</script>

<template>
  <div class="hero-art" aria-hidden="true">
    <img
      class="hero-island"
      :src="island"
      alt=""
      width="383"
      height="691"
      decoding="async"
      fetchpriority="high"
    />
    <img class="hero-pickaxe" :src="pickaxe" alt="" width="102" height="100" />
    <img class="hero-sword" :src="sword" alt="" width="92" height="113" />
  </div>
</template>

<style scoped>
.hero-art {
  position: relative;
  width: 100%;
  max-width: 654px;
  aspect-ratio: 654 / 695;
  justify-self: center;
  pointer-events: none;
}

.hero-art img {
  position: absolute;
  max-width: none;
}

.hero-island {
  top: 0.21%;
  left: 20.72%;
  width: 58.56%;
  height: auto;
  aspect-ratio: 383 / 691.3;
  object-fit: fill;
  filter: drop-shadow(0 30px 50px rgb(0 0 0 / 50%));
}

.hero-pickaxe,
.hero-sword {
  height: auto;
  object-fit: fill;
}

.hero-pickaxe {
  top: 12.63%;
  left: 92.18%;
  width: 15.5%;
  aspect-ratio: 102 / 100;
  transform: translate(-50%, -50%) rotate(14deg);
  filter: drop-shadow(0 0 22px rgb(255 181 71 / 35%));
}

.hero-sword {
  top: 69.15%;
  left: 10.73%;
  width: 14%;
  aspect-ratio: 92 / 113;
  transform: translate(-50%, -50%) rotate(-18deg);
  filter: drop-shadow(0 0 22px rgb(132 92 255 / 50%));
}

@media (min-width: 960px) {
  .hero-art {
    aspect-ratio: 654 / 600;
  }
  .hero-pickaxe {
    top: 14.63%;
  }
  .hero-sword {
    top: 80.1%;
  }
}
</style>
