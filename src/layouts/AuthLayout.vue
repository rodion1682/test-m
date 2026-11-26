<script setup>
import { useId } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BaseModal from '@/components/base/BaseModal/BaseModal.vue'
import campsite from '@/assets/images/blockhaven/lore-warden.jpg'
import {
  clearPendingAuthAction,
  getPendingAuthAction,
} from '@/utils/pendingAuthAction'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  backdrop: { type: String, default: 'entry' },
})

const router = useRouter()
const route = useRoute()
const titleId = useId()

function handleClose() {
  const pending = getPendingAuthAction(route)
  if (pending) {
    clearPendingAuthAction()
    void router.replace(pending.returnTo)
    return
  }
  void router.push({ name: 'HomePage' })
}
</script>

<template>
  <div
    class="auth-backdrop"
    :class="{ 'login-backdrop': backdrop === 'login' }"
    aria-hidden="true"
  />
  <BaseModal
    show
    class="auth-dialog"
    :close-label="$t('blockhaven_auth_close')"
    :aria-labelledby="titleId"
    @close="handleClose"
  >
    <div class="auth-layout">
      <section class="auth-content">
        <h1 :id="titleId" tabindex="-1" autofocus>{{ title }}</h1>
        <p v-if="subtitle" class="auth-description">{{ subtitle }}</p>
        <slot />
      </section>
      <aside v-if="$slots.aside" class="auth-aside">
        <img :src="campsite" alt="" decoding="async" />
        <slot name="aside" />
      </aside>
    </div>
  </BaseModal>
</template>

<style scoped>
.auth-backdrop {
  position: fixed;
  z-index: 60;
  inset: 0;
  background: var(--bh-bg);
}

.auth-dialog {
  width: min(982px, calc(100% - 24px));
  border-radius: 22px;
}

.auth-dialog::backdrop {
  background: rgb(12 10 29 / 35%);
  backdrop-filter: none;
}

.auth-layout {
  display: grid;
}

.auth-content {
  min-width: 0;
  padding: 24px 18px 28px;
}

.auth-content h1 {
  margin: 0 44px 18px 0;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.04em;
}

.auth-content h1:focus {
  outline: none;
}

.auth-description {
  margin-bottom: 18px;
  color: var(--bh-link);
}

.auth-aside {
  position: relative;
  display: grid;
  align-content: end;
  justify-items: start;
  gap: 10px;
  min-height: 145px;
  isolation: isolate;
  padding: 20px 18px;
  color: var(--bh-link);
}

.auth-aside img,
.auth-aside::after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
}

.auth-aside img {
  object-fit: cover;
  object-position: center 69%;
}

.auth-aside::after {
  background: linear-gradient(transparent 35%, var(--bh-bg));
  content: '';
}

@media (min-width: 780px) {
  .auth-backdrop {
    background: var(--bh-bg)
      url('@/assets/images/blockhaven/auth-entry-backdrop.png') center / cover
      no-repeat;
  }

  .login-backdrop {
    background-image: url('@/assets/images/blockhaven/auth-login-backdrop.png');
  }

  .auth-dialog {
    border-radius: 28px;
  }

  .auth-layout {
    grid-template-columns: 42% minmax(0, 1fr);
    grid-template-areas: 'aside content';
    min-height: 600px;
  }

  .auth-content {
    grid-area: content;
    padding: 43px 40px 40px;
  }

  .auth-content h1 {
    font-size: 34px;
    line-height: 1.55;
  }

  .auth-aside {
    grid-area: aside;
    padding: 28px;
  }
}
</style>
