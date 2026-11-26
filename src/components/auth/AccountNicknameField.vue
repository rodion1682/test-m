<script setup>
import { useId } from 'vue'
import BaseInput from '@/components/base/BaseInput.vue'

defineProps({
  nickname: { type: String, default: null },
})

const hintId = useId()
</script>

<template>
  <div class="nickname-field">
    <BaseInput
      :model-value="nickname ?? ''"
      :label="$t('account_nickname_readonly')"
      :aria-describedby="nickname === '' ? hintId : undefined"
      readonly
    />
    <p v-if="nickname === ''" :id="hintId">
      {{ $t('account_nickname_missing') }}
    </p>
  </div>
</template>

<style scoped>
.nickname-field {
  min-width: 0;
}

.nickname-field :deep(input) {
  background: rgb(255 255 255 / 5%);
  color: var(--bh-muted);
}

.nickname-field p {
  margin-top: 6px;
  color: var(--bh-muted);
  font-size: 13px;
  line-height: 1.5;
}
</style>
