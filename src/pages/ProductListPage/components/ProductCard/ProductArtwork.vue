<script setup>
import { computed, ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { PackageIcon } from '@/components/icons'

const props = defineProps({
  product: { type: Object, required: true },
  details: Boolean,
})

const canHover = useMediaQuery('(hover: hover)')
const failedImages = ref(new Set())
const loadedHoverImage = ref('')
const image = computed(() =>
  [props.product.image, props.product.hoverImage].find(
    src => src && !failedImages.value.has(src),
  ),
)
const hoverImage = computed(() => {
  const src = props.product.hoverImage
  return canHover.value &&
    !props.details &&
    src !== image.value &&
    !failedImages.value.has(src)
    ? src
    : ''
})
</script>

<template>
  <div
    class="product-art relative grid aspect-square place-items-center overflow-hidden rounded-2xl"
    :class="{
      'has-hover-image': hoverImage && loadedHoverImage === hoverImage,
      'product-art--details': details,
    }"
  >
    <img
      v-if="image"
      :key="image"
      class="primary-image"
      :src="image"
      alt=""
      :loading="details ? 'eager' : 'lazy'"
      decoding="async"
      @error="failedImages.add(image)"
    />
    <SvgIcon
      v-else
      :icon="PackageIcon"
      class="size-11 text-[var(--bh-subtle)]"
      inherit-color
    />

    <img
      v-if="hoverImage"
      :key="hoverImage"
      class="hover-image"
      :src="hoverImage"
      alt=""
      loading="lazy"
      decoding="async"
      @load="loadedHoverImage = hoverImage"
      @error="failedImages.add(hoverImage)"
    />
    <span v-if="product.badge" class="badge" :data-badge="product.badgeType">
      {{ product.badge }}
    </span>
  </div>
</template>

<style scoped>
.product-art {
  background: radial-gradient(
      ellipse at 50% 45%,
      rgb(132 92 255 / 30%),
      transparent 75%
    ),
    #1e1a3b;
}

.product-art img {
  grid-area: 1 / 1;
  width: 60%;
  height: 60%;
  object-fit: contain;
  filter: drop-shadow(0 14px 36px rgb(0 0 0 / 45%));
}
.hover-image {
  opacity: 0;
}

.badge {
  position: absolute;
  inset: 12px auto auto 12px;
  border-radius: 8px;
  padding: 5px 10px;
  background: var(--bh-subtle);
  color: var(--bh-bg);
  font-size: 12px;
  font-weight: 700;
  line-height: 14px;
}
.badge[data-badge='popular'] {
  background: var(--bh-accent);
  color: #2a1700;
}
.badge[data-badge='seasonal'] {
  background: #9f85ff;
  color: #14102b;
}
.badge[data-badge='limited'] {
  background: #ff7a8a;
  color: #2a0910;
}
.badge[data-badge='new'] {
  background: #7dc7ff;
  color: #101527;
}

.product-art--details {
  min-height: 192px;
  aspect-ratio: auto;
  border-radius: 22px;
  background: radial-gradient(
      ellipse 60% 55% at 50% 45%,
      rgb(132 92 255 / 34%),
      transparent
    ),
    #1e1a3b;
}
.product-art--details img {
  width: min(64%, 256px);
  height: 148px;
  filter: drop-shadow(0 20px 52px rgb(0 0 0 / 50%));
}
.product-art--details .badge {
  inset: 16px auto auto 16px;
  max-width: calc(100% - 80px);
  padding: 5px 12px;
  font-size: 13px;
  line-height: 22px;
}

@media (min-width: 800px) {
  .product-art--details {
    min-height: 400px;
  }
  .product-art--details img {
    height: var(--details-art-height, 256px);
  }
}

@media (hover: hover) {
  .product-card:hover .has-hover-image .primary-image {
    opacity: 0;
  }
  .product-card:hover .has-hover-image .hover-image {
    opacity: 1;
  }
}
</style>
