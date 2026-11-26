import { onUnmounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/stores/account/user'
import { useToast } from '@/composables/useToast'
import axios from '@/plugins/axios'

const supportedImageTypes = ['image/jpeg', 'image/png', 'image/webp']
const maxAttachmentSize = 5 * 1024 * 1024

export function useContactForm(props, close) {
  const { t } = useI18n()
  const user = useUserStore()
  const toast = useToast()
  const form = reactive({ name: '', email: '', message: '' })
  const attachment = ref(null)
  const attachmentError = ref('')
  const submissionError = ref('')
  const sending = ref(false)
  let request

  watch(
    () => props.show,
    open => {
      if (!open) return
      Object.assign(form, {
        name: '',
        email: user.userEmail || '',
        message: '',
      })
      clearAttachment()
      submissionError.value = ''
    },
    { immediate: true },
  )

  onUnmounted(() => request?.abort())

  function clearAttachment() {
    attachment.value = null
    attachmentError.value = ''
  }

  function handleAttachment(file) {
    if (sending.value) return
    clearAttachment()
    if (!file) return

    if (!supportedImageTypes.includes(file.type)) {
      attachmentError.value = t('contact_us_modal_attachment_invalid_type')
      return
    }
    if (file.size > maxAttachmentSize) {
      attachmentError.value = t('contact_us_modal_attachment_too_large')
      return
    }
    attachment.value = file
  }

  async function handleSubmit() {
    if (sending.value) return
    submissionError.value = ''
    if (!form.name || !form.email || !form.message) {
      submissionError.value = t('contact_us_modal_fill_all_fields')
      return
    }

    request = new AbortController()
    sending.value = true

    try {
      const data = new FormData()
      data.set('name', form.name)
      data.set('email', form.email)
      data.set('message', form.message)
      if (props.topic) data.set('topic', props.topic)
      if (attachment.value) data.set('attachment', attachment.value)

      const { data: response } = await axios.post('/contact-us', data, {
        signal: request.signal,
      })
      if (request.signal.aborted) return
      if (response?.status !== 'OK') {
        submissionError.value =
          response?.message || t('contact_us_modal_failed_to_send')
        return
      }
      toast.success(t('contact_us_modal_message_sent'))
      close()
    } catch (error) {
      if (!request.signal.aborted)
        submissionError.value =
          error.response?.data?.message || t('contact_us_modal_failed_to_send')
    } finally {
      request = null
      sending.value = false
    }
  }

  return {
    form,
    attachment,
    attachmentError,
    submissionError,
    sending,
    clearAttachment,
    handleAttachment,
    handleSubmit,
  }
}
