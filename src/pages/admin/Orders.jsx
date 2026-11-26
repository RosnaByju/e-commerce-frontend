import { useState } from 'react';
import api, { errMsg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/Spinner';
import Empty from '../../components/Empty';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { dateTime, imageUrl, money, shortId } from '../../services/format';

const STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

export default function Orders() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch('/orders/admin/all');
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const open = (o) => { setSelected(o); setStatus(o.status); };

  const save = async () => {
    setBusy(true);
    try {
      const { data: res } = await api.patch(`/orders/${selected._id}/status`, { status });
      toast.success('Order status updated');
      setSelected(res.order);
      reload();
    } catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  };

  if (loading) return <Spinner />;
  if (error) return <p className="alert error">{error}</p>;

  return (
    <>
      <h1>Orders</h1>
      {data.orders.length === 0 ? <Empty title="No orders yet" text="Customer orders will appear here." /> : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Email</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th /></tr></thead>
            <tbody>
              {data.orders.map((o) => (
                <tr key={o._id}>
                  <td>{shortId(o._id)}</td><td>{o.user?.name || '—'}</td><td>{o.user?.email || '—'}</td>
                  <td>{o.items.reduce((s, i) => s + i.quantity, 0)}</td><td>{money(o.totalAmount)}</td>
                  <td><StatusBadge status={o.status} /></td><td>{dateTime(o.createdAt)}</td>
                  <td className="actions"><button className="btn btn-sm btn-ghost" onClick={() => open(o)}>Details</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <Modal title={`Order ${shortId(selected._id)}`} onClose={() => setSelected(null)} wide>
          <div className="meta">
            <div><span className="muted small">Customer</span><div>{selected.user?.name}</div></div>
            <div><span className="muted small">Email</span><div>{selected.user?.email}</div></div>
            <div><span className="muted small">Placed</span><div>{dateTime(selected.createdAt)}</div></div>
          </div>
          <ul className="lines">
            {selected.items.map((it, i) => (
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
          <div className="row between total"><span>Total</span><strong>{money(selected.totalAmount)}</strong></div>
          <div className="row gap wrap status-row">
            <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={selected.status === 'Cancelled'}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <button className="btn btn-primary" onClick={save} disabled={busy || status === selected.status}>{busy ? 'Saving…' : 'Update status'}</button>
          </div>
          {selected.status === 'Cancelled'
            ? <p className="muted small">Cancelled orders cannot be reopened.</p>
            : <p className="muted small">Cancelling an order returns its items to stock.</p>}
        </Modal>
      )}
    </>
  );
}
