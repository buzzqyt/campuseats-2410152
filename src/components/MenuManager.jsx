import { useState } from 'react'
import { Loading } from './Status.jsx'
import { useSubscription } from '../hooks/useSubscription.js'
import {
  addMenuItem,
  deleteMenuItem,
  setItemAvailable,
  setMenuItemPopularity,
  subscribeToMenu,
} from '../services/vendors.js'

function MenuManager({ vendorId }) {
  const {
    data: items,
    loading,
    error: subscriptionError,
  } = useSubscription(subscribeToMenu, [vendorId, 'price-low'], [])
  const [values, setValues] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    photoUrl: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [popularityDrafts, setPopularityDrafts] = useState({})
  const [savingPopularityId, setSavingPopularityId] = useState(null)

  function handleChange(event) {
    setValues((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }))
  }

  async function handleAddItem(event) {
    event.preventDefault()
    setError('')
    const name = values.name.trim()
    const description = values.description.trim()
    const category = values.category.trim()
    const price = Number(values.price)

    if (!name || !description || !category || !Number.isFinite(price) || price <= 0) {
      setError('Enter a name, description, category, and a price greater than zero.')
      return
    }

    setBusy(true)
    try {
      await addMenuItem(vendorId, {
        name,
        description,
        category,
        price,
        photoUrl: values.photoUrl.trim(),
      })
      setValues({ name: '', description: '', price: '', category: '', photoUrl: '' })
    } catch (err) {
      setError(`Could not add menu item: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  async function handleAvailabilityChange(item, available) {
    setError('')
    try {
      await setItemAvailable(vendorId, item.id, available)
    } catch (err) {
      setError(`Could not update ${item.name}: ${err.message}`)
    }
  }

  async function handlePopularitySave(item) {
    const popularity = Number(
      popularityDrafts[item.id] ?? item.popularity ?? 0,
    )
    if (!Number.isInteger(popularity) || popularity < 0) {
      setError('Popularity must be a non-negative whole number.')
      return
    }

    setError('')
    setSavingPopularityId(item.id)
    try {
      await setMenuItemPopularity(vendorId, item.id, popularity)
      setPopularityDrafts((previous) => ({
        ...previous,
        [item.id]: String(popularity),
      }))
    } catch (err) {
      setError(`Could not update ${item.name} popularity: ${err.message}`)
    } finally {
      setSavingPopularityId(null)
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete ${item.name} from the menu?`)) return

    setError('')
    try {
      await deleteMenuItem(vendorId, item.id)
    } catch (err) {
      setError(`Could not delete ${item.name}: ${err.message}`)
    }
  }

  return (
    <section className="card">
      <h2>Manage menu</h2>
      {subscriptionError && (
        <p className="field-error" role="alert">
          Could not load menu items: {subscriptionError}
        </p>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}

      <form className="form" onSubmit={handleAddItem}>
        <label htmlFor="item-name">Item name</label>
        <input
          id="item-name"
          name="name"
          value={values.name}
          onChange={handleChange}
          required
        />
        <label htmlFor="item-description">Description</label>
        <input
          id="item-description"
          name="description"
          value={values.description}
          onChange={handleChange}
          required
        />
        <label htmlFor="item-price">Price (RM)</label>
        <input
          id="item-price"
          name="price"
          type="number"
          min="0.01"
          step="0.01"
          value={values.price}
          onChange={handleChange}
          required
        />
        <label htmlFor="item-category">Category</label>
        <input
          id="item-category"
          name="category"
          value={values.category}
          onChange={handleChange}
          required
        />
        <label htmlFor="item-photo">Photo URL (optional)</label>
        <input
          id="item-photo"
          name="photoUrl"
          type="url"
          value={values.photoUrl}
          onChange={handleChange}
        />
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Adding…' : 'Add menu item'}
        </button>
      </form>

      {loading ? (
        <Loading />
      ) : (
        <ul className="order-list">
          {items.map((item) => (
            <li className="card" key={item.id}>
              <h3>{item.name}</h3>
              <p className="muted">{item.category} · RM {item.price.toFixed(2)}</p>
              <label>
                <input
                  type="checkbox"
                  checked={item.available}
                  onChange={(event) =>
                    handleAvailabilityChange(item, event.target.checked)
                  }
                />
                Available
              </label>
              <label htmlFor={`popularity-${item.id}`}>Popularity</label>
              <div className="row">
                <input
                  id={`popularity-${item.id}`}
                  type="number"
                  min="0"
                  step="1"
                  value={
                    popularityDrafts[item.id] ?? String(item.popularity ?? 0)
                  }
                  onChange={(event) =>
                    setPopularityDrafts((previous) => ({
                      ...previous,
                      [item.id]: event.target.value,
                    }))
                  }
                />
                <button
                  className="btn btn-small"
                  type="button"
                  onClick={() => handlePopularitySave(item)}
                  disabled={
                    savingPopularityId !== null ||
                    Number(popularityDrafts[item.id] ?? item.popularity ?? 0)
                      === Number(item.popularity ?? 0)
                  }
                >
                  {savingPopularityId === item.id ? 'Saving…' : 'Save'}
                </button>
              </div>
              <button
                className="btn btn-outline"
                type="button"
                onClick={() => handleDelete(item)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default MenuManager
