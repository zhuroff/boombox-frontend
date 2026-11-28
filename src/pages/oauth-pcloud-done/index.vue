<template>
  <h1 class="oauth-done">
    {{ localize(status === 'ok' ? 'settings.snackbar.connectPcloudSuccess' : 'settings.snackbar.connectPcloudError') }}
  </h1>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { publishPcloudOauthResult } from '~features/pcloud-connect/lib/oauth'
import { useLocalization } from '~shared/model'

const { localize } = useLocalization()
const route = useRoute()
const router = useRouter()
const status = route.query['status'] === 'ok' ? 'ok' : 'error'

onMounted(() => {
  publishPcloudOauthResult(status)
  window.close()
  window.setTimeout(() => {
    void router.replace({ path: '/settings', query: { pcloud: status } })
  }, 300)
})
</script>

<style lang="scss" scoped>
.oauth-done {
  margin: 0;
  padding: 2rem;
}
</style>
