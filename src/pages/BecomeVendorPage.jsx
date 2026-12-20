import { useState } from 'react'
import { Link } from 'react-router'
import { Loading } from '../components/Status.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'
import { applyAsVendor, subscribeToMyVendor } from '../services/vendors.js'

function BecomeVendorPage() {
  const { user } = useAuth()
  const {
    data: myVendor,
    loading,
    error: subscriptionError,
  } = useSubscription(subscribeToMyVendor, [user?.uid])
  const [values, setValues] = useState({ name: '', location: '', openHours: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (loading) return <Loading />

  if (subscriptionError) {
    return (
      <section className="card">
        <p className="field-error" role="alert">
          Could not load your shop application: {subscriptionError}
        </p>
      </section>
    )
  }

  if (myVendor) {
    return (
      <section className="card">
        {myVendor.approved ? (
          <p>Approved. Go to your <Link to="/dashboard">dashboard</Link>.</p>
        ) : (
          <p>Your application is waiting for an admin.</p>
        )}
      </section>
    )
  }

  const handleChange = (event) => {
    setValues((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const application = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, value.trim()]),
    )
    if (Object.values(application).some((value) => value === '')) {
      setError('Fill in all three fields.')
      return
    }

    setBusy(true)
    try {
      await applyAsVendor(user, application)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card">
      <h2>Open a shop on CampusEats</h2>
      <form className="form" onSubmit={handleSubmit}>
        <label htmlFor="name">Shop name</label>
        <input
          id="name"
          name="name"
          type="text"
          value={values.name}
          onChange={handleChange}
          required
        />
        <label htmlFor="location">Location</label>
        <input
          id="location"
          name="location"
          type="text"
          value={values.location}
          onChange={handleChange}
          required
        />
        <label htmlFor="openHours">Opening hours</label>
        <input
          id="openHours"
          name="openHours"
          type="text"
          value={values.openHours}
          onChange={handleChange}
          required
        />
        {error && <p className="field-error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Applying…' : 'Apply'}
        </button>
      </form>
    </section>
  )
}

export default BecomeVendorPage
