import { useMyOrders } from '../hooks/useMyOrders.js'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import OrderStatus from '../components/OrderStatus.jsx'
import OrderActions from '../components/OrderActions.jsx'

function OrdersPage() {
  const { orders, loading, error } = useMyOrders()

  if (loading) return <Loading />

  if (error) {
    return <ErrorMessage message={error} />
  }

  if (orders.length === 0) {
    return <p className="muted">No orders placed yet.</p>
  }

  return (
    <section>
      <h2 className="section-title">Your orders</h2>

      {orders.map((order) => (
        <article className="card" key={order.id}>
          <h3>
            {order.vendorName} · pickup {order.pickupTime}
          </h3>

          <p>
            {order.items
              .map((item) => `${item.qty}× ${item.name}`)
              .join(', ')}
          </p>

          <p className="muted">
            Placed{' '}
            {order.createdAt
              ? order.createdAt.toDate().toLocaleString('en-MY')
              : 'just now'}
          </p>

          <p className="price">
            RM {order.total.toFixed(2)}
          </p>
          
          <OrderStatus status={order.status} />
          {order.status === 'Received' && <OrderActions order={order} />}
        </article>
      ))}
    </section>
  )
}

export default OrdersPage