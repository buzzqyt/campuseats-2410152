import { Link } from 'react-router'
import OrderActions from '../components/OrderActions.jsx'
import OrderStatus from '../components/OrderStatus.jsx'
import { Loading } from '../components/Status.jsx'
import { useMyOrders } from '../hooks/useMyOrders.js'

function OrdersPage() {
  const { orders, loading, error } = useMyOrders()

  if (loading) return <Loading />
  if (error) {
    return (
      <div className="card error" role="alert">
        <p>Could not load orders: {error}</p>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <section>
        <h2 className="section-title">Your orders</h2>
        <p className="muted">You have no orders yet.</p>
        <Link to="/">Browse vendors</Link>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">Your orders</h2>
      <ul className="order-list">
        {orders.map((order) => {
          const createdAt = order.createdAt?.toDate?.()
          return (
            <li className="card" key={order.id}>
              <h3>{order.vendorName} · pickup {order.pickupTime}</h3>
              <p className="muted">
                {order.mahallah}
              </p>
              <p>{order.items.map((item) => `${item.qty}× ${item.name}`).join(', ')}</p>
              <OrderStatus status={order.status} />
              {order.status === 'Received' && <OrderActions order={order} />}
              <p className="muted">
                Placed {createdAt ? createdAt.toLocaleString('en-MY') : 'just now'}
              </p>
              <p className="price">RM {order.total.toFixed(2)}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default OrdersPage
