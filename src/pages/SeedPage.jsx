import { useState } from 'react'
import { backfillMenuPopularity, seedDemoData } from '../services/vendors.js'

function SeedPage() {
  const [message, setMessage] = useState('')

  async function handleSeed() {
    setMessage('Seeding…')
    try {
      const response = await fetch('/api/vendors.json')
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      const vendors = await response.json()
      await seedDemoData(vendors)
      setMessage(`Done: ${vendors.length} vendors written to Firestore.`)
    } catch (err) {
      setMessage(`Failed: ${err.message}`)
    }
  }

  async function handlePopularityBackfill() {
    setMessage('Adding popularity scores…')
    try {
      const count = await backfillMenuPopularity()
      setMessage(`Done: popularity scores added to ${count} menu items.`)
    } catch (err) {
      setMessage(`Failed: ${err.message}`)
    }
  }

  return (
    <section className="auth-page card">
      <h2>Seed Firestore</h2>
      <button className="btn" type="button" onClick={handleSeed}>
        Load demo data
      </button>
      <button className="btn btn-outline" type="button" onClick={handlePopularityBackfill}>
        Add missing popularity scores
      </button>
      {message && <p role="status">{message}</p>}
    </section>
  )
}

export default SeedPage
