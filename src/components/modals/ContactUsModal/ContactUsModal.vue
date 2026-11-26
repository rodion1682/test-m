<script setup>
import { useId } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseModal from '@/components/base/BaseModal/BaseModal.vue'
import ContactCampsite from './components/ContactCampsite.vue'
import ContactAttachment from './components/ContactAttachment/ContactAttachment.vue'
import { useContactForm } from './composables/useContactForm'

const props = defineProps({
  show: Boolean,
  supportEmail: { type: String, default: '' },
  topic: { type: String, default: '' },
})
const emit = defineEmits(['close'])

const titleId = useId()
const {
  form,
  attachment,
  attachmentError,
  submissionError,
  sending,
  clearAttachment,
  handleAttachment,
  handleSubmit,
} = useContactForm(props, () => emit('close'))
</script>

<template>
  <BaseModal
    :show="show"
    :close-label="$t('blockhaven_close_contact')"
    :close-disabled="sending"
    class="contact-dialog"
    :aria-labelledby="titleId"
    @close="emit('close')"
  >
    <div v-if="show" class="contact-grid">
      <ContactCampsite :support-email="supportEmail" />

      <form
        class="contact-form bh-dialog-fields"
        :aria-busy="sending"
        @submit.prevent="handleSubmit"
      >
        <h2 :id="titleId" class="bh-section-title mb-1 pe-[42px]">
          {{ $t('blockhaven_contact_title') }}
        </h2>
        <BaseInput
          v-model.trim="form.name"
          variant="blockhaven"
          :label="$t('blockhaven_contact_name')"
          placeholder="Alex Carter"
          autocomplete="name"
          minlength="3"
          :readonly="sending"
          required
        />
        <BaseInput
          v-model.trim="form.email"
          variant="blockhaven"
          :label="$t('blockhaven_contact_email')"
          placeholder="you@mail.com"
          type="email"
          autocomplete="email"
          maxlength="255"
          :readonly="sending"
          required
        />
        <label
          >{{ $t('blockhaven_contact_message') }}
          <textarea
            v-model.trim="form.message"
            class="resize-none"
            :placeholder="$t('blockhaven_contact_placeholder')"
            rows="4"
            minlength="10"
            maxlength="5000"
            :readonly="sending"
            required
          />
        </label>
        <ContactAttachment
          :file-name="attachment?.name"
          :error="attachmentError"
          :disabled="sending"
          @select="handleAttachment"
          @remove="clearAttachment"
        />
        <p v-if="submissionError" role="alert" class="text-sm text-red-300">
          {{ submissionError }}
        </p>
        <BaseButton
          variant="blockhaven-accent"
          type="submit"
          class="contact-send"
          :disabled="sending"
        >
          {{
            sending
              ? $t('contact_us_modal_sending')
              : $t('blockhaven_contact_send')
          }}
        </BaseButton>
      </form>
    </div>
  </BaseModal>
</template>

<style scoped>
.contact-dialog {
  width: min(calc(100% - 32px), 982px);
  overflow: hidden;
}
.contact-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  max-height: calc(100dvh - 34px);
  overflow-y: auto;
}

.contact-form {
  display: grid;
  align-content: center;
  gap: 14px;
  padding: 24px 20px;
}
.contact-form h2 {
  font-size: 30px;
}
.contact-form textarea {
  font-size: 16px;
}
.contact-form textarea::placeholder {
  color: var(--bh-subtle);
}

@media (width > 700px) {
  .contact-grid {
    grid-template-columns: minmax(0, 42fr) minmax(0, 58fr);
  }

  .contact-form {
    padding: 42px 40px;
  }

  .contact-form h2 {
    font-size: 34px;
    line-height: 1.55;
  }

  .contact-form textarea {
    min-height: 130px;
  }

  .contact-send {
    min-height: 56px;
  }
}
</style>
