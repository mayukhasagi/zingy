// In-memory session store (simulates a backend)
const sessions = {}

export const MOCK_ITEMS = [
  { id: 'item-1', name: 'Burger', price: 250, emoji: '🍔' },
  { id: 'item-2', name: 'Fries', price: 150, emoji: '🍟' },
  { id: 'item-3', name: 'Coke', price: 120, emoji: '🥤' },
  { id: 'item-4', name: 'Pizza', price: 400, emoji: '🍕' },
]

export function createSession(hostName, customItems) {
  const sessionId = Math.random().toString(36).substring(2, 8).toUpperCase()
  sessions[sessionId] = {
    id: sessionId,
    hostName,
    items: customItems && customItems.length > 0 ? customItems : MOCK_ITEMS,
    participants: {},
    createdAt: Date.now(),
  }
  return sessionId
}

export function getSession(sessionId) {
  return sessions[sessionId] || null
}

export function joinSession(sessionId, userName, selectedItems) {
  if (!sessions[sessionId]) return false
  sessions[sessionId].participants[userName] = selectedItems
  return true
}

export function getResults(sessionId) {
  const session = sessions[sessionId]
  if (!session) return null

  const results = {}
  Object.entries(session.participants).forEach(([user, itemIds]) => {
    const items = session.items.filter(i => itemIds.includes(i.id))
    const total = items.reduce((sum, item) => sum + item.price, 0)
    results[user] = { items, total }
  })

  return {
    sessionId,
    items: session.items,
    results,
    grandTotal: session.items.reduce((sum, item) => sum + item.price, 0),
  }
}

// Persist to localStorage for cross-tab sharing
export function saveSessionToStorage(sessionId) {
  const session = sessions[sessionId]
  if (session) {
    try {
      const stored = JSON.parse(localStorage.getItem('zingy_sessions') || '{}')
      stored[sessionId] = session
      localStorage.setItem('zingy_sessions', JSON.stringify(stored))
    } catch (e) {}
  }
}

export function loadSessionFromStorage(sessionId) {
  try {
    const stored = JSON.parse(localStorage.getItem('zingy_sessions') || '{}')
    if (stored[sessionId]) {
      sessions[sessionId] = stored[sessionId]
      return true
    }
  } catch (e) {}
  return false
}

export function updateStoredParticipant(sessionId, userName, selectedItems) {
  try {
    const stored = JSON.parse(localStorage.getItem('zingy_sessions') || '{}')
    if (stored[sessionId]) {
      stored[sessionId].participants[userName] = selectedItems
      sessions[sessionId] = stored[sessionId]
      localStorage.setItem('zingy_sessions', JSON.stringify(stored))
      return true
    }
  } catch (e) {}
  return false
}
