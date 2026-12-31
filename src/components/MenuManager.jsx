import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'
import {
  subscribeToMenu, addMenuItem, setItemAvailable, deleteMenuItem} from '../services/vendors.js'
import { useOnlineStatus } from '../hooks/useOnlineStatus.js'

const EMPTY = {
  name: '',
  description: '',
  price: '',
  category: '',
  popularity: '1',
  photoUrl: '',
}

function MenuManager({ vendorId }) {
  const { data: menu } = useSubscription(
    subscribeToMenu,
    [vendorId, 'default'],
    [],
  )

  const [values, setValues] = useState(EMPTY)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const online = useOnlineStatus()

  function handleChange(e) {
    const { name, value } = e.target

    setValues((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  async function handleAdd(e) {
    e.preventDefault()
    setNote('')

    const price = Number(values.price)
    const popularity = Number(values.popularity)

    if (
      !values.name.trim() ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return setError('Name and a price above 0 are required.')
    }

    if (
      !Number.isInteger(popularity) ||
      popularity < 1 ||
      popularity > 3
    ) {
      return setError('Popularity must be a whole number from 1 to 3.')
    }

    setError('')

    const item = {
      ...values,
      name: values.name.trim(),
      price,
      popularity,
    }

    if (!online) {
      addMenuItem(vendorId, item).catch((err) =>
        console.error('Not sent:', err)
      )

      setValues(EMPTY)
      setNote('Saved on this device. It will sync when you are back online.')
      return
    }

    try {
      await addMenuItem(vendorId, item)
      setValues(EMPTY)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="dash-grid">
      <ul className="card cart-list" style={{ padding: '20px' }}>
        {menu.map((item) => (
          <li
            key={item.id}
            style={{
              listStyle: 'none',
              padding: '16px 0',
              borderBottom: '1px solid #e5e7eb',
            }}
          >
            <p
              className="cart-name"
              style={{ margin: '0 0 12px' }}
            >
              {item.name} · RM {Number(item.price).toFixed(2)}
            </p>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '16px',
              }}
            >
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  margin: 0,
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={item.available}
                  onChange={(e) =>
                    setItemAvailable(
                      vendorId,
                      item.id,
                      e.target.checked,
                    )
                  }
                  style={{
                    width: '18px',
                    height: '18px',
                    margin: 0,
                  }}
                />
                Available
              </label>

              <button
                type="button"
                className="link danger"
                onClick={() => deleteMenuItem(vendorId, item.id)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      <form className="card form" onSubmit={handleAdd}>
        <h3>Add an Item</h3>

        {[
          { name: 'name', label: 'Item Name' },
          { name: 'description', label: 'Description' },
          { name: 'price', label: 'Price (RM)' },
          { name: 'category', label: 'Category' },
          { name: 'popularity', label: 'Popularity (1–3)' },
          { name: 'photoUrl', label: 'Photo Link (optional)' },
        ].map((field) => (
          <div
            key={field.name}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              marginBottom: '16px',
            }}
          >
            <label htmlFor={`menu-${field.name}`}>
              {field.label}
            </label>

            <input
              id={`menu-${field.name}`}
              name={field.name}
              type={
                field.name === 'price' ||
                field.name === 'popularity'
                  ? 'number'
                  : 'text'
              }
              min={
                field.name === 'popularity'
                  ? '1'
                  : field.name === 'price'
                    ? '0'
                    : undefined
              }
              max={
                field.name === 'popularity' ? '3' : undefined
              }
              step={
                field.name === 'popularity'
                  ? '1'
                  : field.name === 'price'
                    ? '0.01'
                    : undefined
              }
              value={values[field.name]}
              onChange={handleChange}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                margin: 0,
              }}
            />
          </div>
        ))}

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        {note && (<p className="pending-note" role="status">{note}</p>)}

        <button type="submit" className="btn">
          Add Item
        </button>
      </form>
    </div>
  )
}

export default MenuManager