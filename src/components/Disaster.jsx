import { useState } from 'react'
import { CHECKLIST_ITEMS, EMERGENCY_INFO } from '../lib/disaster.js'

// read a saved value from localStorage, or use the default
function loadSaved(key, fallback) {
  const saved = localStorage.getItem(key)
  if (saved) {
    return JSON.parse(saved)
  }
  return fallback
}

// save a value to localStorage
function saveValue(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// 1. Alerts: shows the warnings for the current weather
export function AlertsPanel({ alerts }) {
  if (alerts.length === 0) {
    return <p className="text-sm text-cyan-200/80">No warnings right now. Stay safe!</p>
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert) => (
        <div
          key={alert.title}
          className="border p-3"
          style={{
            borderColor: alert.level === 'high' ? '#f43f5e' : '#facc15',
            background: alert.level === 'high' ? 'rgba(244,63,94,0.12)' : 'rgba(250,204,21,0.08)',
          }}
        >
          <p className="font-cyber text-sm font-bold uppercase tracking-wider text-white">
            {alert.level === 'high' ? '🚨' : '⚠️'} {alert.title}
          </p>
          <p className="mt-1 text-sm text-cyan-100/90">{alert.action}</p>
        </div>
      ))}
    </div>
  )
}

// 2. Checklist: tick off things to have ready. Saved in the browser.
export function ChecklistPanel() {
  const [checked, setChecked] = useState(() => loadSaved('disaster-checklist', []))

  function toggleItem(item) {
    let next
    if (checked.includes(item)) {
      next = checked.filter((i) => i !== item)
    } else {
      next = [...checked, item]
    }
    setChecked(next)
    saveValue('disaster-checklist', next)
  }

  const doneCount = checked.length

  return (
    <div>
      <p className="mb-2 text-xs uppercase tracking-widest text-cyan-300/70">
        Ready: {doneCount} / {CHECKLIST_ITEMS.length}
      </p>
      <ul className="space-y-2">
        {CHECKLIST_ITEMS.map((item) => (
          <li key={item}>
            <label className="flex cursor-pointer items-center gap-3 text-sm text-cyan-100">
              <input
                type="checkbox"
                checked={checked.includes(item)}
                onChange={() => toggleItem(item)}
                className="h-4 w-4 accent-pink-400"
              />
              <span className={checked.includes(item) ? 'line-through opacity-60' : ''}>{item}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}

// 3. Contacts: save emergency phone numbers. Saved in the browser.
export function ContactsPanel() {
  const [contacts, setContacts] = useState(() => loadSaved('disaster-contacts', []))
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  function addContact(event) {
    event.preventDefault()
    if (name.trim() === '' || phone.trim() === '') {
      return
    }
    const next = [...contacts, { name: name.trim(), phone: phone.trim() }]
    setContacts(next)
    saveValue('disaster-contacts', next)
    setName('')
    setPhone('')
  }

  function removeContact(index) {
    const next = contacts.filter((_, i) => i !== index)
    setContacts(next)
    saveValue('disaster-contacts', next)
  }

  return (
    <div>
      {contacts.length === 0 && <p className="mb-3 text-sm text-cyan-200/70">No contacts saved yet.</p>}

      <ul className="mb-3 space-y-2">
        {contacts.map((contact, i) => (
          <li key={i} className="flex items-center justify-between gap-2 border border-cyan-400/30 bg-cyan-400/5 p-2 text-sm">
            <span>
              <span className="font-bold text-white">{contact.name}</span>{' '}
              <a className="text-pink-300 underline" href={`tel:${contact.phone}`}>
                {contact.phone}
              </a>
            </span>
            <button
              type="button"
              onClick={() => removeContact(i)}
              className="text-xs uppercase tracking-widest text-pink-400 hover:text-pink-200"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={addContact} className="flex flex-col gap-2 sm:flex-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="flex-1 border border-cyan-400/40 bg-transparent px-3 py-2 text-sm text-white placeholder:text-cyan-300/40"
        />
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone number"
          className="flex-1 border border-cyan-400/40 bg-transparent px-3 py-2 text-sm text-white placeholder:text-cyan-300/40"
        />
        <button
          type="submit"
          className="border border-cyan-300 bg-cyan-400/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-cyan-200 hover:bg-cyan-400/25"
        >
          Add
        </button>
      </form>
    </div>
  )
}

// 4. Safety info: emergency number and official source for a country
export function SafetyPanel({ country }) {
  const info = EMERGENCY_INFO[country]

  if (!info) {
    return <p className="text-sm text-cyan-200/80">No emergency info saved for this country yet. Dial your local emergency number.</p>
  }

  return (
    <div className="space-y-2 text-sm text-cyan-100">
      <p>
        Emergency number:{' '}
        <a className="font-cyber text-xl font-black text-pink-300 underline" href={`tel:${info.number}`}>
          {info.number}
        </a>
      </p>
      <p className="text-cyan-200/80">{info.note}</p>
      <p>
        Official updates:{' '}
        <a className="text-pink-300 underline" href={info.source.url} target="_blank" rel="noreferrer">
          {info.source.name}
        </a>
      </p>
    </div>
  )
}
