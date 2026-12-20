import { useState } from 'react'
import { Link, useParams } from 'react-router'
import MenuList from '../components/MenuList.jsx'
import { ErrorMessage, Loading } from '../components/Status.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { useVendor } from '../hooks/useVendor.js'

function VendorPage() {
  const { id } = useParams()
  return <VendorDetails key={id} id={id} />
}

function VendorDetails({ id }) {
  const { user, loading: authLoading } = useAuth()

  if (authLoading) return <Loading />

  return user
    ? <UserVendorMenu key={user.uid} id={id} user={user} />
    : <GuestVendorMenu id={id} />
}

function UserVendorMenu({ id, user }) {
  const [sortBy, setSortBy] = useLocalStorage(`ce-sort-${user.uid}`, 'popular')
  return <VendorMenu id={id} sortBy={sortBy} onSortChange={setSortBy} />
}

function GuestVendorMenu({ id }) {
  const [sortBy, setSortBy] = useState('popular')
  return <VendorMenu id={id} sortBy={sortBy} onSortChange={setSortBy} />
}

function VendorMenu({ id, sortBy, onSortChange }) {
  const { vendor, menu, loading, error } = useVendor(id, sortBy)

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />
  if (!vendor) return <p className="muted">Vendor not found.</p>

  const items = menu.map((item) => ({
    ...item,
    vendorName: vendor.name,
    vendorOwnerUid: vendor.ownerUid ?? null,
  }))

  return (
    <section>
      <p><Link to="/">← All vendors</Link></p>
      <h2 className="section-title"># {vendor.name}</h2>
      <p className="muted">{vendor.location} · {vendor.openHours}</p>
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
      <MenuList items={items} />
    </section>
  )
}

export default VendorPage
