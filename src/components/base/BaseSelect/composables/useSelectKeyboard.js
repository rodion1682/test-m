const TYPEAHEAD_DELAY = 600

export function useSelectKeyboard({
  expanded,
  enabled,
  active,
  open,
  close,
  confirm,
  activate,
}) {
  let prefix = ''
  let lastKeyTime = 0

  function resetTypeahead() {
    prefix = ''
    lastKeyTime = 0
  }

  function matchOption(event) {
    const character = event.key.toLocaleLowerCase()
    if (event.timeStamp - lastKeyTime > TYPEAHEAD_DELAY) prefix = ''
    prefix += character
    lastKeyTime = event.timeStamp

    const choices = enabled.value
    const repeats = [...prefix].every(letter => letter === character)
    const start = choices.indexOf(active.value) + 1
    const ordered = repeats
      ? [...choices.slice(start), ...choices.slice(0, start)]
      : choices
    const query = repeats ? character : prefix
    const match = ordered.find(option =>
      option.label.toLocaleLowerCase().startsWith(query),
    )
    if (match) activate(match)
  }

  function moveBy(distance) {
    const choices = enabled.value
    const index = choices.indexOf(active.value)
    const next = Math.max(0, Math.min(choices.length - 1, index + distance))
    activate(choices[next])
  }

  function handleKeydown(event) {
    if (
      !enabled.value.length ||
      event.isComposing ||
      event.ctrlKey ||
      event.metaKey
    )
      return

    const { key, altKey } = event
    if (key === 'Tab') {
      confirm()
      return
    }

    if (altKey && key !== 'ArrowDown' && key !== 'ArrowUp') return

    const wasExpanded = expanded.value
    switch (key) {
      case 'Escape':
        if (!wasExpanded) return
        event.stopPropagation()
        close()
        break
      case 'Enter':
      case ' ':
        if (wasExpanded) confirm()
        else open()
        break
      case 'ArrowDown':
      case 'ArrowUp':
        if (altKey && key === 'ArrowUp') {
          if (!wasExpanded) return
          confirm()
        } else if (!wasExpanded) {
          open()
          if (key === 'ArrowUp') activate(enabled.value[0])
        } else if (!altKey) {
          moveBy(key === 'ArrowDown' ? 1 : -1)
        }
        break
      case 'Home':
      case 'End':
        open()
        activate(key === 'Home' ? enabled.value[0] : enabled.value.at(-1))
        break
      case 'PageUp':
      case 'PageDown':
        if (!wasExpanded) return
        moveBy(key === 'PageDown' ? 10 : -10)
        break
      default:
        if (key.length !== 1) return
        open()
        matchOption(event)
    }
    event.preventDefault()
  }

  return { handleKeydown, resetTypeahead }
}
