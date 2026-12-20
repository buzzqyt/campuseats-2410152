import { useState } from 'react'
import { Loading } from '../components/Status.jsx'
import { useSubscription } from '../hooks/useSubscription.js'
import { approveVendor, subscribeToPendingVendors } from '../services/vendors.js'

function AdminPage() {
  const {
    data: pending,
    loading,
    error: subscriptionError,
  } = useSubscription(subscribeToPendingVendors, [], [])
  const [message, setMessage] = useState('')
  const [approvingId, setApprovingId] = useState(null)

  async function handleApprove(vendor) {
    setApprovingId(vendor.id)
    setMessage('')
    try {
      await approveVendor(vendor)
      setMessage(`${vendor.name} approved.`)
    } catch (err) {
      setMessage(`Could not approve: ${err.message}`)
    } finally {
      setApprovingId(null)
    }
  }

  if (loading) return <Loading />

  return (
    <section className="card">
      <h2>Shop applications</h2>
      {message && <p role="status">{message}</p>}
      {subscriptionError && (
        <p className="field-error" role="alert">
          Could not load shop applications: {subscriptionError}
        </p>
      )}
      {!subscriptionError && pending.length === 0 && (
        <p>No applications waiting.</p>
      )}
      {pending.map((vendor) => (
        <div className="card" key={vendor.id}>
          <p>{vendor.name} · {vendor.location}</p>
          <button
            className="btn"
            type="button"
            onClick={() => handleApprove(vendor)}
            disabled={approvingId !== null}
          >
            {approvingId === vendor.id ? 'Approving…' : 'Approve'}
          </button>
        </div>
      ))}
    </section>
  )
}

export default AdminPage
