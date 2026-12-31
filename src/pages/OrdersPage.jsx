import { useMyOrders } from '../hooks/useMyOrders.js'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import OrderStatus from '../components/OrderStatus.jsx'
import OrderActions from '../components/OrderActions.jsx'

function OrdersPage() {
  const { orders, loading, error, fromCache } = useMyOrders()

  if (loading) return <Loading />

  if (error) {
    return <ErrorMessage message={error} />
  }

  return (
    <section>
      <h2 className="section-title">Your orders</h2>

      {fromCache && (
        <p className="cache-note">
          Saved copy from your last connection.
        </p>
      )}

      {orders.length === 0 && (
        <p className="muted">No orders placed yet.</p>
      )}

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

          {order.pending && (
            <p className="pending-note">
              Waiting to send: it will go automatically when you are online.
            </p>
          )}

          {order.status === 'Received' && (
            <OrderActions order={order} />
          )}
        </article>
      ))}
    </section>
  )
}

export default OrdersPage