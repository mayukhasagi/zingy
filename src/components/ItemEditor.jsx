import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

function EditableRow({ item, onUpdate, onRemove }) {
  const [editing, setEditing] = useState(false)
  const [localName, setLocalName] = useState(item.name)
  const [localPrice, setLocalPrice] = useState(String(item.price))

  const commit = () => {
    const p = parseFloat(localPrice)
    if (!localName.trim() || isNaN(p) || p <= 0) return
    onUpdate(item.id, { name: localName.trim(), price: Math.round(p) })
    setEditing(false)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.2 }}
      className={`rounded-2xl border-2 transition-all duration-150 overflow-hidden
        ${editing ? 'border-primary/40 bg-orange-50/60' : 'border-gray-100 bg-white'}
      `}
    >
      {editing ? (
        <div className="p-3 flex gap-2 items-center">
          <span className="text-xl w-8 text-center shrink-0">{item.emoji}</span>
          <input
            autoFocus
            value={localName}
            onChange={e => setLocalName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && commit()}
            className="flex-1 px-3 py-1.5 rounded-xl border-2 border-primary/30 bg-white font-body text-gray-800 text-sm focus:outline-none focus:border-primary"
            placeholder="Item name"
          />
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-primary font-display font-700 text-sm">₹</span>
            <input
              value={localPrice}
              onChange={e => setLocalPrice(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && commit()}
              className="w-20 px-2 py-1.5 rounded-xl border-2 border-primary/30 bg-white font-display font-700 text-gray-800 text-sm focus:outline-none focus:border-primary text-right"
              placeholder="0"
              type="number"
              min="1"
            />
          </div>
          <button
            onClick={commit}
            className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0 hover:bg-primary/90 transition-colors"
          >
            ✓
          </button>
        </div>
      ) : (
        <div className="px-4 py-3 flex items-center gap-3">
          <span className="text-xl w-8 text-center shrink-0">{item.emoji}</span>
          <span className="flex-1 font-body text-gray-800 text-sm">{item.name}</span>
          <span className="font-display font-700 text-primary shrink-0">₹{item.price}</span>
          <div className="flex gap-1 shrink-0">
            <button
              onClick={() => { setLocalName(item.name); setLocalPrice(String(item.price)); setEditing(true) }}
              className="w-7 h-7 rounded-lg bg-orange-50 text-primary text-xs flex items-center justify-center hover:bg-orange-100 transition-colors"
              title="Edit"
            >
              ✏️
            </button>
            <button
              onClick={() => onRemove(item.id)}
              className="w-7 h-7 rounded-lg bg-red-50 text-accent text-xs flex items-center justify-center hover:bg-red-100 transition-colors"
              title="Remove"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </motion.div>
  )
}

export default function ItemEditor({ items, onChange }) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newPrice, setNewPrice] = useState('')

  const handleUpdate = (id, changes) => {
    onChange(items.map(item => item.id === id ? { ...item, ...changes } : item))
  }

  const handleRemove = (id) => {
    onChange(items.filter(item => item.id !== id))
  }

  const handleAdd = () => {
    const p = parseFloat(newPrice)
    if (!newName.trim() || isNaN(p) || p <= 0) return
    const newItem = {
      id: `manual-${Date.now()}`,
      name: newName.trim(),
      price: Math.round(p),
      emoji: '🍽️',
    }
    onChange([...items, newItem])
    setNewName('')
    setNewPrice('')
    setShowAddForm(false)
  }

  const total = items.reduce((s, i) => s + i.price, 0)

  return (
    <div className="flex flex-col gap-2">
      <AnimatePresence initial={false}>
        {items.map(item => (
          <EditableRow
            key={item.id}
            item={item}
            onUpdate={handleUpdate}
            onRemove={handleRemove}
          />
        ))}
      </AnimatePresence>

      {/* Add item */}
      <AnimatePresence>
        {showAddForm ? (
          <motion.div
            key="addform"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-2xl border-2 border-secondary/40 bg-emerald-50/50 overflow-hidden"
          >
            <div className="p-3 flex gap-2 items-center">
              <span className="text-xl w-8 text-center shrink-0">🍽️</span>
              <input
                autoFocus
                value={newName}
                onChange={e => setNewName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
                className="flex-1 px-3 py-1.5 rounded-xl border-2 border-secondary/30 bg-white font-body text-gray-800 text-sm focus:outline-none focus:border-secondary"
                placeholder="Item name"
              />
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-secondary font-display font-700 text-sm">₹</span>
                <input
                  value={newPrice}
                  onChange={e => setNewPrice(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAdd()}
                  className="w-20 px-2 py-1.5 rounded-xl border-2 border-secondary/30 bg-white font-display font-700 text-gray-800 text-sm focus:outline-none focus:border-secondary text-right"
                  placeholder="0"
                  type="number"
                  min="1"
                />
              </div>
              <button
                onClick={handleAdd}
                className="w-8 h-8 bg-secondary rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0 hover:bg-secondary/90 transition-colors"
              >
                ✓
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="addbtn"
            onClick={() => setShowAddForm(true)}
            className="w-full py-2.5 rounded-2xl border-2 border-dashed border-gray-200 text-sm text-gray-400 font-display font-600 hover:border-primary/40 hover:text-primary transition-all duration-150"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
          >
            + Add missing item
          </motion.button>
        )}
      </AnimatePresence>

      {/* Total */}
      {items.length > 0 && (
        <div className="flex justify-between items-center px-4 py-2 bg-orange-50 rounded-2xl mt-1">
          <span className="font-display font-600 text-gray-600 text-sm">
            {items.length} item{items.length !== 1 ? 's' : ''}
          </span>
          <span className="font-display font-800 text-lg text-primary">₹{total}</span>
        </div>
      )}
    </div>
  )
}
