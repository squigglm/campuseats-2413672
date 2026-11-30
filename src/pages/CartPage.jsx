//displays the cart, connect the buttons to its functions (change and remove), handle checkout
import { useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { placeOrders } from '../services/orders.js'
import { useNavigate } from 'react-router'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { useCart } from '../hooks/useCart.js'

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
  
async function handlePlaceOrder(details) {
    setError('')

    try {
      // TODO 4: await placeOrders(user, cart, details), then clearCart(), then navigate('/orders')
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

        {error && <p className="field-error" role="alert">{error}</p>}
      </div>

      <CheckoutForm 
       defaultName={user?.displayName ?? ''}
       onPlaceOrder={handlePlaceOrder}   
      />
    </div>
  )
}

export default CartPage