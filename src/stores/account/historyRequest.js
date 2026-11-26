import axios from '@/plugins/axios'
import { useCurrencyStore } from '../preferences/currency'
import { useLanguageStore } from '../preferences/language'

const freshForMs = 30_000
const historyReads = new WeakMap()

export function forgetHistory(store) {
  historyReads.delete(store)
}

export async function fetchHistory(
  store,
  endpoint,
  recordsKey,
  fallbackMessage,
) {
  const key = JSON.stringify([
    useCurrencyStore().currentCurrencyCode,
    useLanguageStore().currentLanguageId,
  ])
  const previous = historyReads.get(store)
  if (previous?.key === key) {
    if (previous.pending) return previous.promise
    if (
      previous.loadedAt != null &&
      Date.now() - previous.loadedAt < freshForMs
    )
      return
  }

  if (previous && previous.key !== key) {
    store[recordsKey] = []
    store.currentPage = 1
  }

  const read = { key, pending: true, loadedAt: null, promise: null }
  historyReads.set(store, read)
  store.loading = true
  store.error = null
  read.promise = (async () => {
    try {
      const { data } = await axios.get(endpoint)
      if (historyReads.get(store) !== read) return
      if (data.status !== 'OK') throw new Error(data.message || fallbackMessage)

      const records = data.payload || []
      if (!Array.isArray(records)) throw new Error(fallbackMessage)
      store[recordsKey] = records
      store.currentPage = Math.min(
        store.currentPage,
        Math.max(1, Math.ceil(records.length / store.perPage)),
      )
      read.loadedAt = Date.now()
    } catch (error) {
      if (historyReads.get(store) === read)
        store.error = error.message || fallbackMessage
    } finally {
      if (historyReads.get(store) === read) {
        read.pending = false
        store.loading = false
      }
    }
  })()
  return read.promise
}
