import { useEffect, useState } from 'react'
import { subscribeToMenu, subscribeToVendor } from '../services/vendors.js'

export function useVendor(vendorId, sortBy) {
  const [vendor, setVendor] = useState(undefined)
  const [menu, setMenu] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    const stopVendor = subscribeToVendor(vendorId, setVendor, (err) =>
      setError(err.message)
    )
    const stopMenu = subscribeToMenu(vendorId, sortBy, setMenu, (err) =>
      setError(err.message)
    )

    return () => {
      stopVendor()
      stopMenu()
    }
  }, [vendorId, sortBy])

  return { vendor, menu, loading: vendor === undefined && !error, error }
}
