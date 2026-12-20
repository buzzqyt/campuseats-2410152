import { useState } from 'react'
import { Loading } from './Status.jsx'
import { useSubscription } from '../hooks/useSubscription.js'
import {
  STATUSES,
  subscribeToVendorOrders,
  updateOrderStatus,
} from '../services/orders.js'

function VendorOrders({ ownerUid }) {
  const {
    data: orders,
    loading,
    error: subscriptionError,
  } = useSubscription(subscribeToVendorOrders, [ownerUid], [])
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')

  async function handleStatusChange(orderId, status) {
    setError('')
    setUpdatingId(orderId)
    try {
      await updateOrderStatus(orderId, status)
    } catch (err) {
      setError(`Could not update order: ${err.message}`)
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) return <Loading />

  const active = orders.filter((order) => order.status !== 'Collected')

  return (
    <section className="card">
      <h2>Incoming orders ({active.length})</h2>
      {subscriptionError && (
        <p className="field-error" role="alert">
          Could not load orders: {subscriptionError}
        </p>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}
      {!subscriptionError && active.length === 0 && (
        <p className="muted">No active orders.</p>
      )}
      <ul className="order-list">
        {active.map((order) => {
          const currentIndex = STATUSES.indexOf(order.status)
          const next =
            currentIndex >= 0 && currentIndex < STATUSES.length - 1
              ? STATUSES[currentIndex + 1]
              : null

          return (
            <li className="card" key={order.id}>
              <h3>{order.studentName} · {order.pickupTime}</h3>
              <p>{order.items.map((item) => `${item.qty}× ${item.name}`).join(', ')}</p>
              <p className="muted">{order.status}</p>
              {next && (
                <button
                  className="btn"
                  type="button"
                  onClick={() => handleStatusChange(order.id, next)}
                  disabled={updatingId !== null}
                >
                  {updatingId === order.id ? 'Updating…' : `Mark ${next}`}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default VendorOrders
