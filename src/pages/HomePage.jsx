//display the vendor list with message if fail to load
import { useVendors } from '../hooks/useVendors.js'
import VendorCard from '../components/VendorCard.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import { useOnlineStatus } from '../hooks/useOnlineStatus.js'

function HomePage() {
  const { vendors, loading, error, reload } = useVendors()
  const online = useOnlineStatus() 

  if (loading) return <Loading />

  // Offline on the very first visit: nothing is cached yet
  if (!online && vendors.length === 0) {
    return <p className="muted">Connect once to download the menus.</p>
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={reload} />
  }

  if (vendors.length === 0) {
    return <p>No vendors available.</p>
  }

  return (
    <section>
      <h2 className="section-title">Choose a vendor</h2>

      <div className="vendor-grid">
        {vendors.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>
    </section>
  )
}

export default HomePage