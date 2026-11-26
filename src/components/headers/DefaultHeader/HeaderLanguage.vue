<script setup>
import { computed } from 'vue'
import CustomDropdown from '@/components/ui/CustomDropdown.vue'
import SvgIcon from '@/components/icons/SvgIcon.vue'
import { ArrowDownIcon, GlobeIcon } from '@/components/icons'
import { useLanguageStore } from '@/stores/preferences/language'

defineProps({
  menu: Boolean,
  hover: Boolean,
})

const language = useLanguageStore()
const selectedId = computed({
  get: () => language.currentLanguageId,
  set: value => language.changeLanguage(value),
})
const options = computed(() =>
  language.languages.map(({ title, id }) => ({
    label: title,
    value: String(id),
  })),
)
</script>

<template>
  <CustomDropdown
    v-if="options.length > 1"
    :class="menu ? '' : '!w-auto shrink-0'"
    v-model="selectedId"
    :options="options"
    :suffix-icon="ArrowDownIcon"
    :aria-label="$t('Language')"
    :trigger-aria-label="
      $t('Language') + ' ' + language.currentLanguageCode.toUpperCase()
    "
    :trigger-classes="
      menu ? 'h-[42px] border-white/10 bg-white/5' : 'border-none h-auto p-2'
    "
    :triggers="hover ? ['hover'] : []"
    :container="menu ? '#blockhaven-mobile-menu' : 'body'"
    :placement="menu ? 'bottom-start' : 'bottom'"
    :distance="menu ? 8 : 16"
    :delay="{ show: 0, hide: 120 }"
  >
    <span class="flex items-center gap-2">
      <SvgIcon :icon="GlobeIcon" class="size-5" />
      <span class="text-sm font-medium uppercase">{{
        language.currentLanguageCode
      }}</span>
    </span>
  </CustomDropdown>
</template>
