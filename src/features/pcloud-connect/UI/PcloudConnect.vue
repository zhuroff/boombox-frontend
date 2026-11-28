<template>
  <Button
    :label="localize('settings.connectPcloud')"
    :isDisabled="pending"
    @click="connect"
  />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Button } from '~shared/UI'
import { api } from '~shared/api'
import { useLocalization, useSnackbar } from '~shared/model'
import { isPcloudAuthorizeUrl, openPcloudPopup, subscribePcloudOauthResult } from '../lib/oauth'

const { localize } = useLocalization()
const { setSnackbarMessage } = useSnackbar()
const route = useRoute()
const router = useRouter()
const pending = ref(false)

let stopListening = () => {}
let stopWatchingPopup = () => {}

const showResult = (status: 'ok' | 'error') => {
  pending.value = false
  setSnackbarMessage({
    type: status === 'ok' ? 'success' : 'error',
    message: localize(status === 'ok' ? 'settings.snackbar.connectPcloudSuccess' : 'settings.snackbar.connectPcloudError')
  })
}

const connect = async () => {
  pending.value = true

  try {
    const { data } = await api.get<{ url: string }>('/api/clouds/pcloud/authorize')
    if (!isPcloudAuthorizeUrl(data.url)) {
      showResult('error')
      return
    }

    const popup = openPcloudPopup(data.url)
    if (!popup) {
      return
    }

    stopWatchingPopup()
    const timer = window.setInterval(() => {
      if (!popup.closed) {
        return
      }

      window.clearInterval(timer)
      pending.value = false
    }, 400)
    stopWatchingPopup = () => window.clearInterval(timer)
  } catch {
    showResult('error')
  }
}

onMounted(() => {
  const status = route.query['pcloud']
  if (status === 'ok' || status === 'error') {
    showResult(status)
    void router.replace({ path: '/settings' })
  }

  stopListening = subscribePcloudOauthResult(showResult)
})

onUnmounted(() => {
  stopListening()
  stopWatchingPopup()
})
</script>
