// Words that indicate non-food lines — skip these
const IGNORE_PATTERNS = [
  /total/i,
  /gst/i,
  /tax/i,
  /service/i,
  /charge/i,
  /balance/i,
  /subtotal/i,
  /sub-total/i,
  /thank\s*you/i,
  /receipt/i,
  /invoice/i,
  /bill\s*no/i,
  /table\s*no/i,
  /order\s*no/i,
  /cash/i,
  /change/i,
  /paid/i,
  /discount/i,
  /tip/i,
  /amount/i,
  /date/i,
  /time/i,
  /phone/i,
  /address/i,
  /welcome/i,
  /visit\s*again/i,
  /www\./i,
  /^\s*#/,
  /^\s*-+\s*$/,
  /^\s*=+\s*$/,
]

// Emoji mapping for common food items
const EMOJI_MAP = {
  burger: '🍔',
  fries: '🍟',
  chips: '🍟',
  coke: '🥤',
  cola: '🥤',
  soda: '🥤',
  water: '💧',
  juice: '🧃',
  coffee: '☕',
  tea: '🍵',
  pizza: '🍕',
  pasta: '🍝',
  noodle: '🍜',
  ramen: '🍜',
  rice: '🍚',
  biryani: '🍛',
  curry: '🍛',
  salad: '🥗',
  soup: '🍲',
  sandwich: '🥪',
  wrap: '🫔',
  taco: '🌮',
  chicken: '🍗',
  fish: '🐟',
  shrimp: '🦐',
  egg: '🍳',
  bread: '🍞',
  cake: '🎂',
  ice: '🍦',
  cookie: '🍪',
  donut: '🍩',
  beer: '🍺',
  wine: '🍷',
  cocktail: '🍹',
  milkshake: '🥛',
  paneer: '🧀',
  dal: '🍲',
  roti: '🫓',
  naan: '🫓',
  dosa: '🥞',
  idli: '🍱',
  samosa: '🥟',
  pav: '🍞',
  vada: '🥯',
  manchurian: '🥡',
  fried: '🍳',
  grilled: '🥩',
  steak: '🥩',
  lamb: '🍖',
  mutton: '🍖',
}

/**
 * Pick an emoji for an item name
 */
function getEmoji(name) {
  const lower = name.toLowerCase()
  for (const [key, emoji] of Object.entries(EMOJI_MAP)) {
    if (lower.includes(key)) return emoji
  }
  return '🍽️'
}

/**
 * Generate a unique-ish item id
 */
let itemCounter = 0
function makeId() {
  return `ocr-item-${++itemCounter}-${Date.now()}`
}

/**
 * Parse raw OCR text into structured receipt items.
 * Returns: [{ id, name, price, emoji }]
 */
export function parseReceiptText(rawText) {
  const lines = rawText.split('\n')
  const items = []

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.length < 2) continue

    // Skip ignored lines
    if (IGNORE_PATTERNS.some(pat => pat.test(trimmed))) continue

    // Try to find a price in the line
    // Matches patterns like: "Burger 250", "Fries   ₹150", "Coke - 120.00", "2x Pizza 400"
    const priceMatch = trimmed.match(
      /(?:^|[\s\-x×*])(?:Rs\.?|₹|INR\s*)?\s*(\d{1,5}(?:\.\d{1,2})?)\s*(?:Rs\.?|₹|INR)?\s*$/i
    )

    if (!priceMatch) continue

    const price = Math.round(parseFloat(priceMatch[1]))
    if (price <= 0 || price > 99999) continue

    // Extract name: everything before the price match
    const priceIndex = trimmed.lastIndexOf(priceMatch[0])
    let name = trimmed.slice(0, priceIndex).trim()

    // Clean up quantity prefix like "2x ", "1 x "
    name = name.replace(/^\d+\s*[xX×]\s*/, '')
    // Remove leading dashes, dots, asterisks
    name = name.replace(/^[\-\.\*\#]+\s*/, '')
    // Collapse multiple spaces
    name = name.replace(/\s{2,}/g, ' ').trim()

    if (!name || name.length < 2) continue
    // Skip if name is purely numeric
    if (/^\d+$/.test(name)) continue

    items.push({
      id: makeId(),
      name: toTitleCase(name),
      price,
      emoji: getEmoji(name),
    })
  }

  return items
}

function toTitleCase(str) {
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/**
 * Fallback: return mock items when OCR finds nothing useful
 */
export const FALLBACK_ITEMS = [
  { id: 'mock-1', name: 'Burger', price: 250, emoji: '🍔' },
  { id: 'mock-2', name: 'Fries', price: 150, emoji: '🍟' },
  { id: 'mock-3', name: 'Coke', price: 120, emoji: '🥤' },
  { id: 'mock-4', name: 'Pizza', price: 400, emoji: '🍕' },
]
