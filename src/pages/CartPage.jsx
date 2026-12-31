// Displays the cart and handles checkout.
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useCart } from '../hooks/useCart.js'
import { useOnlineStatus } from '../hooks/useOnlineStatus.js'
import { placeOrders } from '../services/orders.js'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'

function CartPage() {
  const {
    cart,
    total,
    changeQty,
    removeFromCart,
    clearCart,
  } = useCart()

  const { user } = useAuth()
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const online = useOnlineStatus()

  async function handlePlaceOrder(details) {
    setError('')

    if (!online) {
      placeOrders(user, cart, details).catch((err) =>
        console.error('Not sent:', err)
      )

      clearCart()
      navigate('/orders')
      return
    }

    try {
      await placeOrders(user, cart, details)
      clearCart()
      navigate('/orders')
    } catch (err) {
      setError(`Could not place the order: ${err.message}`)
    }
  }

  if (cart.length === 0) {
    return (
      <p className="muted">
        Your cart is empty. Pick something from a menu first.
      </p>
    )
  }

  return (
    <div className="cart-layout">
      <div className="card">
        <h2>Shopping Cart</h2>

        <ul className="cart-list">
          {cart.map((line) => (
            <CartItem
              key={line.item.id}
              line={line}
              onChangeQty={changeQty}
              onRemove={removeFromCart}
            />
          ))}
        </ul>

        <p className="cart-total">
          Total: RM {total.toFixed(2)}
        </p>

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
      </div>

      <CheckoutForm
        defaultName={user?.displayName ?? ''}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  )
}

export default CartPage