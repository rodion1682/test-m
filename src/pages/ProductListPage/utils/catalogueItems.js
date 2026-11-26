const staticDomain = (import.meta.env.VITE_STATIC_DOMAIN || '').replace(
  /\/$/,
  '',
)

function imageUrl(path) {
  if (typeof path !== 'string' || !path) return ''
  if (!staticDomain || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(path)) return path
  return staticDomain + '/' + path.replace(/^\//, '')
}

function hasBadge(item, keys) {
  return keys.some(key => [true, 1, '1'].includes(item[key]))
}

export function mapCatalogueItem(item, t) {
  const badges = [
    [
      'popular',
      t('product_list_badge_popular'),
      ['popular', 'is_popular', 'isPopular'],
    ],
    [
      'limited',
      t('product_list_badge_limited'),
      ['limited', 'is_limited', 'isLimited'],
    ],
    [
      'seasonal',
      t('product_list_badge_seasonal'),
      ['seasonal', 'is_seasonal', 'isSeasonal'],
    ],
    ['new', t('product_list_badge_new'), ['new', 'is_new', 'isNew']],
  ]
  const [badgeType = '', badge = ''] =
    badges.find(([, , keys]) => hasBadge(item, keys)) || []
  const title = item.title || ''
  const items = (Array.isArray(item.items) ? item.items : [])
    .filter(Boolean)
    .map(content => ({ ...content, image: imageUrl(content.image_url) }))
  const contentsCount = items.reduce(
    (sum, content) => sum + (Number(content.quantity) || 1),
    0,
  )

  return {
    id: item.id,
    name: title,
    title,
    price: item.price_points,
    old_price: item.old_price_points,
    rating: item.rating,
    image: imageUrl(item.image_url),
    hoverImage: imageUrl(item.hover_image_url),
    image_url: item.image_url,
    description:
      item.description ||
      (contentsCount ? t('product_list_pack_items', contentsCount) : ''),
    badge,
    badgeType,
    items,
  }
}

export function sortCatalogueItems(items, sort) {
  if (sort === 'rating')
    return [...items].sort(
      (a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0),
    )
  const direction = sort === 'desc' ? -1 : 1
  return [...items].sort(
    (a, b) => direction * ((Number(a.price) || 0) - (Number(b.price) || 0)),
  )
}
