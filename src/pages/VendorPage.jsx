import { useState } from 'react'
import { useParams } from 'react-router'
import MenuList from '../components/MenuList.jsx'
import { ErrorMessage, Loading } from '../components/Status.jsx'
import VendorStatus from '../components/VendorStatus.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { useVendors } from '../hooks/useVendors.js'

function VendorPage() {
  const { id } = useParams()
  const { vendors, loading, error, reload } = useVendors()
  const { user, loading: authLoading } = useAuth()

  if (loading || authLoading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  const vendor = vendors.find((entry) => entry.id === id)
  if (!vendor) return <p className="muted">Vendor not found.</p>

  return user
    ? <UserVendorMenu key={user.uid} vendor={vendor} user={user} />
    : <GuestVendorMenu vendor={vendor} />
}

function UserVendorMenu({ vendor, user }) {
  const [sortBy, setSortBy] = useLocalStorage(`ce-sort-${user.uid}`, 'popular')
  return <VendorMenu vendor={vendor} sortBy={sortBy} onSortChange={setSortBy} />
}

function GuestVendorMenu({ vendor }) {
  const [sortBy, setSortBy] = useState('popular')
  return <VendorMenu vendor={vendor} sortBy={sortBy} onSortChange={setSortBy} />
}

function VendorMenu({ vendor, sortBy, onSortChange }) {
  const sortedMenu = [...vendor.menu].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price
    if (sortBy === 'price-high') return b.price - a.price
    return vendor.menu.indexOf(a) - vendor.menu.indexOf(b)
  })

  return (
    <section>
      <h2 className="section-title">Menu: {vendor.name}</h2>
      <p className="muted">{vendor.location}</p>
      <VendorStatus openHours={vendor.openHours} />
      <div className="row" style={{ justifyContent: 'flex-end', margin: '1rem 0' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
          Sort by
          <select value={sortBy} onChange={(event) => onSortChange(event.target.value)}>
            <option value="popular">Popularity</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </label>
      </div>
      <MenuList items={sortedMenu} />
    </section>
  )
}

export default VendorPage
