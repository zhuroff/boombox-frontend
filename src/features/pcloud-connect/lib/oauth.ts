export const PCLOUD_OAUTH_SOURCE = 'boombox-pcloud-oauth'

export type PcloudOauthMessage = {
  source: typeof PCLOUD_OAUTH_SOURCE
  status: 'ok' | 'error'
}

export const isPcloudOauthMessage = (data: unknown): data is PcloudOauthMessage => {
  if (!data || typeof data !== 'object') {
    return false
  }

  const payload = data as { source?: string; status?: string }
  return payload.source === PCLOUD_OAUTH_SOURCE && (payload.status === 'ok' || payload.status === 'error')
}

export const isPcloudAuthorizeUrl = (value: string) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname === 'my.pcloud.com'
  } catch {
    return false
  }
}

export const openPcloudPopup = (url: string) => {
  if (!isPcloudAuthorizeUrl(url)) {
    return null
  }

  const popup = window.open(url, 'pcloud-oauth', 'width=680,height=700')
  if (!popup) {
    window.location.assign(url)
  }

  return popup
}

export const publishPcloudOauthResult = (status: 'ok' | 'error') => {
  if (!window.opener) {
    return
  }

  const payload: PcloudOauthMessage = { source: PCLOUD_OAUTH_SOURCE, status }
  window.opener.postMessage(payload, window.location.origin)
}

export const subscribePcloudOauthResult = (onResult: (status: 'ok' | 'error') => void) => {
  const onWindowMessage = (event: MessageEvent) => {
    if (event.origin !== window.location.origin || !isPcloudOauthMessage(event.data)) {
      return
    }

    onResult(event.data.status)
  }

  window.addEventListener('message', onWindowMessage)

  return () => {
    window.removeEventListener('message', onWindowMessage)
  }
}
