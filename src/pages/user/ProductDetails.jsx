import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/Spinner';
import Modal from '../../components/Modal';
import StockLabel from '../../components/StockLabel';
import { imageUrl, money, shortId } from '../../services/format';

export default function ProductDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch(`/products/${id}`);
  const [qty, setQty] = useState(1);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(null);

  if (loading && !data) return <Spinner />;
  if (error) return <p className="alert error">{error}</p>;
  const p = data.product;
  const validQty = Number.isInteger(qty) && qty >= 1 && qty <= p.stock;

  const buyNow = () => {
    if (!user) return navigate('/login', { state: { from: `/products/${id}` } });
    if (user.role === 'admin') return toast.error('Admins cannot place customer orders');
    if (!validQty) return toast.error(`Enter a quantity between 1 and ${p.stock}`);
    setConfirming(true);
  };

  const confirm = async () => {
    setBusy(true);
    try {
      // only product + quantity are sent – the server decides the price & total
      const { data: res } = await api.post('/orders', { items: [{ product: p._id, quantity: qty }] });
      setConfirming(false);
      setPlaced(res.order);
      setQty(1);
      reload();
    } catch (e) {
      setConfirming(false);
      toast.error(errMsg(e));
      reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Link to="/" className="muted small">← Back to shop</Link>
      {placed && (
        <div className="alert success">
          <strong>Order confirmed!</strong> Order {shortId(placed._id)} for {money(placed.totalAmount)} has been placed.{' '}
          <Link to="/my-orders">View my orders</Link>
        </div>
      )}
      <div className="detail">
        <div className="detail-img"><img src={imageUrl(p.image)} alt={p.name} /></div>
        <div className="detail-info">
          <span className="muted">{p.category?.name || 'Uncategorised'}</span>
          <h1>{p.name}</h1>
          <div className="detail-price">{money(p.price)}</div>
          <StockLabel stock={p.stock} />
          {p.description && <p className="desc">{p.description}</p>}

          <div className="buy">
            <label>Quantity
              <input type="number" min="1" max={p.stock} value={Number.isNaN(qty) ? '' : qty} disabled={p.stock === 0}
                onChange={(e) => setQty(e.target.value === '' ? NaN : parseInt(e.target.value, 10))} />
            </label>
            <button className="btn btn-primary" disabled={p.stock === 0} onClick={buyNow}>{p.stock === 0 ? 'Out of stock' : 'Buy now'}</button>
          </div>
        </div>
      </div>

      {confirming && (
        <Modal title="Confirm your order" onClose={() => setConfirming(false)}>
          <p><strong>{p.name}</strong> × {qty}</p>
          <p className="muted small">Estimated total {money(p.price * qty)}. The final amount is calculated by the server when you confirm.</p>
          <div className="row end gap">
            <button className="btn btn-ghost" onClick={() => setConfirming(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={confirm} disabled={busy}>{busy ? 'Placing…' : 'Confirm order'}</button>
          </div>
        </Modal>
      )}
    </>
  );
}
