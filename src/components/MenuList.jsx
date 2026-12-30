import { useEffect, useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import { subscribeToMenu } from '../services/vendors.js'
import { Loading, ErrorMessage } from './Status.jsx'
import MenuItemCard from './MenuItemCard.jsx'
import { useSearchParams } from 'react-router'

function MenuListContent({ vendorId, vendorName, vendorOwnerUid, user }) {
  const { addToCart } = useCart()

  const [sortBy, setSortBy] = useLocalStorage(
    user ? 'ce-sort-' + user.uid : 'ce-sort-guest',
    'default',
    Boolean(user)
  )
  const [params, setParams] = useSearchParams()

  const activeSort =
    params.get('sort') === 'price' ? 'price-low' : sortBy

  function handleSortChange(event) {
    setSortBy(event.target.value)

    // Remove the shortcut's sorting instruction when the user chooses again.
    if (params.has('sort')) {
      const nextParams = new URLSearchParams(params)
      nextParams.delete('sort')
      setParams(nextParams, { replace: true })
    }
  }

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    setItems([])

    const stopMenu = subscribeToMenu(
      vendorId,
      activeSort,
      (menu) => {
        setItems(menu)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      }
    )

    return () => stopMenu()
  }, [vendorId, activeSort])

  return (
    <>
      <div className="menu-sort">
        <label htmlFor="menu-sort">Sort menu:</label>

        <select
          id="menu-sort"
          className="sort-select"
          value={activeSort}
          onChange={handleSortChange}
        >
          <option value="default">Default order</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
          <option value="popular">Popular first</option>
        </select>

        {!user && (
          <p className="muted">
            Log in to save your sorting preference.
          </p>
        )}
      </div>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage
          message={error}
          onRetry={() => window.location.reload()}
        />
      ) : items.length === 0 ? (
        <p className="muted">No items to display.</p>
      ) : (
        <div className="grid">
          {items.map((item) => (
            <MenuItemCard
              key={item.id}
              item={{ ...item, vendorName, vendorOwnerUid }}
              onAdd={addToCart}
            />
          ))}
        </div>
      )}
    </>
  )
}

function MenuList({ vendorId, vendorName, vendorOwnerUid }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <p className="muted">Loading preference…</p>
  }

  return (
    <MenuListContent
      key={`${user?.uid ?? 'guest'}:${vendorId}`}
      vendorId={vendorId}
      vendorName={vendorName}
      vendorOwnerUid={vendorOwnerUid}
      user={user}
    />
  )
}

export default MenuList