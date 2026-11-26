import useFetch from '../../hooks/useFetch';
import Spinner from '../../components/Spinner';
import Empty from '../../components/Empty';
import StatusBadge from '../../components/StatusBadge';
import { Link } from 'react-router-dom';
import { dateTime, imageUrl, money, shortId } from '../../services/format';

export default function MyOrders() {
  const { data, loading, error } = useFetch('/orders/my-orders');
  if (loading) return <Spinner />;
  if (error) return <p className="alert error">{error}</p>;
  const orders = data.orders;

  return (
    <>
      <h1>My orders</h1>
      {orders.length === 0 ? (
        <Empty title="No orders yet" text="Orders you place will show up here."><Link to="/" className="btn btn-primary">Start shopping</Link></Empty>
      ) : (
        <div className="stack">
          {orders.map((o) => (
            <article key={o._id} className="card order">
              <div className="row between wrap">
                <div><strong>Order {shortId(o._id)}</strong><div className="muted small">{dateTime(o.createdAt)}</div></div>
                <StatusBadge status={o.status} />
              </div>
              <ul className="lines">
                {o.items.map((it, i) => (
                  <li key={i}>
                    <img src={imageUrl(it.product?.image)} alt="" />
                    <div className="grow">
                      <div>{it.name || it.product?.name || 'Removed product'}</div>
                      <div className="muted small">{it.quantity} × {money(it.price)}</div>
                    </div>
                    <strong>{money(it.quantity * it.price)}</strong>
                  </li>
                ))}
              </ul>
              <div className="row between total"><span>Total</span><strong>{money(o.totalAmount)}</strong></div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
