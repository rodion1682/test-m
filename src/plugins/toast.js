let toastModule

function loadToast() {
  toastModule ??= Promise.all([
    import('vue3-toastify'),
    import('vue3-toastify/dist/index.css'),
  ])
    .then(([module]) => {
      module.updateGlobalOptions({
        autoClose: 2500,
        clearOnUrlChange: false,
        position: 'bottom-right',
      })
      return module.toast
    })
    .catch(error => {
      toastModule = undefined
      throw error
    })
  return toastModule
}

function showToast(type, message, options) {
  void loadToast()
    .then(show => {
      if (type === 'default') show(message, options)
      else show[type](message, options)
    })
    .catch(error => console.error('Unable to show notification:', error))
}

export const toast = Object.fromEntries(
  ['info', 'success', 'warning', 'error', 'default'].map(type => [
    type,
    (message, options) => showToast(type, message, options),
  ]),
)

export const toastPlugin = {
  install(app) {
    app.provide('$toast', toast)
    app.config.globalProperties.$toast = toast
  },
}
