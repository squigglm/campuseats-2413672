import { useEffect, useState } from 'react'
import { subscribeToVendor } from '../services/vendors.js'

export function useVendor(vendorId) {
  const [vendor, setVendor] = useState(undefined)
  const [error, setError] = useState(null)

  useEffect(() => {
    setVendor(undefined)
    setError(null)

    const stopVendor = subscribeToVendor(
      vendorId,
      setVendor,
      (err) => setError(err.message)
    )

    return () => stopVendor()
  }, [vendorId])

  return {
    vendor,
    loading: vendor === undefined && !error,
    error,
  }
}