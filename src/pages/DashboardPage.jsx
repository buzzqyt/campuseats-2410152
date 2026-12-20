import { useState } from 'react'
import { Link } from 'react-router'
import MenuManager from '../components/MenuManager.jsx'
import { Loading } from '../components/Status.jsx'
import VendorOrders from '../components/VendorOrders.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'
import { setVendorOpen, subscribeToMyVendor } from '../services/vendors.js'

function DashboardPage() {
  const { user } = useAuth()
  const {
    data: vendor,
    loading,
    error: subscriptionError,
  } = useSubscription(subscribeToMyVendor, [user?.uid])
  const [error, setError] = useState('')

  async function handleOpenChange(event) {
    setError('')
    try {
      await setVendorOpen(vendor.id, event.target.checked)
    } catch (err) {
      setError(`Could not update shop status: ${err.message}`)
    }
  }

  if (loading) return <Loading />
  if (subscriptionError) {
    return (
      <p className="field-error" role="alert">
        Could not load your shop: {subscriptionError}
      </p>
    )
  }
  if (!vendor) {
    return (
      <p>
        You do not own a shop yet. <Link to="/become-vendor">Apply</Link>.
      </p>
    )
  }

  return (
    <section>
      <div className="row">
        <h2 className="section-title">{vendor.name} dashboard</h2>
        <label>
          <input
            type="checkbox"
            checked={Boolean(vendor.isOpen)}
            onChange={handleOpenChange}
          />
          Open now
        </label>
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="dash-grid">
        <VendorOrders ownerUid={vendor.ownerUid ?? user.uid} />
        <MenuManager vendorId={vendor.id} />
      </div>
    </section>
  )
}

export default DashboardPage
