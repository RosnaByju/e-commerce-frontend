import useFetch from '../../hooks/useFetch';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';
import { dateTime, money, shortId } from '../../services/format';

export default function Dashboard() {
  const { data, loading, error } = useFetch('/admin/stats');
  if (loading) return <Spinner />;
  if (error) return <p className="alert error">{error}</p>;
  const { stats, recentOrders } = data;
  const tiles = [['Products', stats.products], ['Categories', stats.categories], ['Orders', stats.orders], ['Customers', stats.customers]];

  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        {tiles.map(([label, n]) => (
          <div key={label} className="card stat"><div className="muted">{label}</div><div className="stat-n">{n}</div></div>
        ))}
      </div>
      <h2>Recent orders</h2>
      {recentOrders.length === 0 ? <p className="muted">No orders yet.</p> : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o._id}>
                  <td>{shortId(o._id)}</td><td>{o.user?.name || '—'}</td><td>{money(o.totalAmount)}</td>
                  <td><StatusBadge status={o.status} /></td><td>{dateTime(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
