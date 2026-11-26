const key = 'blockhaven-pending-auth-action'

export function getAuthReturnPath(value) {
  return typeof value === 'string' &&
    value.startsWith('/') &&
    !value.startsWith('//') &&
    !value.includes('\\')
    ? value
    : null
}

function readPendingAction() {
  try {
    const pending = JSON.parse(sessionStorage.getItem(key))
    const action = pending?.action
    if (
      getAuthReturnPath(pending?.returnTo) &&
      Number.isSafeInteger(action?.id) &&
      action.id > 0 &&
      ['pack', 'product'].includes(action.type) &&
      (action.kind === 'removeFromCart' ||
        (action.kind === 'addToCart' &&
          Number.isSafeInteger(action.count) &&
          action.count > 0))
    )
      return pending
  } catch {
    // Malformed storage has no action to resume.
  }
  return null
}

export function stageAuthAction(returnTo, action) {
  sessionStorage.setItem(key, JSON.stringify({ returnTo, action }))
}

export function getPendingAuthAction(route) {
  const pending = readPendingAction()
  return pending &&
    route.meta.guestOnly &&
    route.query.redirect === pending.returnTo
    ? pending
    : null
}

export function clearPendingAuthAction() {
  sessionStorage.removeItem(key)
}

export function discardPendingAuthActionOutside(route) {
  if (!getPendingAuthAction(route)) clearPendingAuthAction()
}
