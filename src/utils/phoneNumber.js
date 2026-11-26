const phonePattern = /^\+[0-9]{7,14}$/

export function phoneErrorKey(value) {
  const phone = String(value ?? '').trim()
  if (!phone) return 'Phone number is required'
  return phonePattern.test(phone) ? '' : 'phone_invalid_format'
}

export function normalizeSavedPhone(value) {
  const phone = String(value ?? '').trim()
  const compact = phone.replace(/[\s().-]/g, '')
  return phonePattern.test(compact) ? compact : phone
}
