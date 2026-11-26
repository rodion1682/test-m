import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { toastPlugin } from './plugins/toast'
import i18n from './plugins/i18n'
import 'floating-vue/style.css'
import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(toastPlugin)
app.use(i18n)
app.mount('#app')
