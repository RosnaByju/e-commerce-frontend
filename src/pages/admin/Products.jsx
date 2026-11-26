import { useState } from 'react';
import api, { errMsg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/Spinner';
import Empty from '../../components/Empty';
import Modal from '../../components/Modal';
import StockLabel from '../../components/StockLabel';
import { imageUrl, money } from '../../services/format';

const blank = { name: '', price: '', stock: '', category: '', description: '' };

function ProductForm({ product, categories, onDone, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState(product ? {
    name: product.name, price: product.price, stock: product.stock, category: product.category?._id || '', description: product.description || '',
  } : blank);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(product ? imageUrl(product.image) : null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const pickFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(f.type)) return toast.error('Use a JPG, PNG, WEBP or GIF image');
    if (f.size > 2 * 1024 * 1024) return toast.error('Image must be 2 MB or smaller');
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error('Enter a product name');
    if (form.price === '' || Number(form.price) < 0) return toast.error('Enter a valid price');
    if (form.stock === '' || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) return toast.error('Stock must be a whole number');
    if (!form.category) return toast.error('Select a category');
    if (!product && !file) return toast.error('Upload a product image');

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append('image', file);

    setBusy(true);
    try {
      if (product) await api.put(`/products/${product._id}`, fd);
      else await api.post('/products', fd);
      toast.success(product ? 'Product updated' : 'Product added');
      onDone();
    } catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <Modal title={product ? 'Edit product' : 'Add product'} onClose={onClose} wide>
      <form className="form" onSubmit={submit}>
        <label>Name<input value={form.name} onChange={set('name')} /></label>
        <div className="two">
          <label>Price (₹)<input type="number" min="0" step="0.01" value={form.price} onChange={set('price')} /></label>
          <label>Stock<input type="number" min="0" step="1" value={form.stock} onChange={set('stock')} /></label>
        </div>
        <label>Category
          <select value={form.category} onChange={set('category')}>
            <option value="">Select a category</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </label>
        <label>Description (optional)<textarea rows="3" value={form.description} onChange={set('description')} /></label>
        <label>Image
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={pickFile} />
        </label>
        {preview && <img className="preview" src={preview} alt="Preview" />}
        <div className="row end gap">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Products() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch('/products');
  const cats = useFetch('/categories');
  const [modal, setModal] = useState(null); // null | 'new' | product

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try { await api.delete(`/products/${p._id}`); toast.success('Product deleted'); reload(); }
    catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      <div className="row between wrap">
        <h1>Products</h1>
        <button className="btn btn-primary" onClick={() => (cats.data?.categories.length ? setModal('new') : toast.error('Create a category first'))}>Add product</button>
      </div>

      {loading ? <Spinner /> : error ? <p className="alert error">{error}</p> : data.products.length === 0 ? (
        <Empty title="No products yet" text="Add a product to start selling." />
      ) : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th /></tr></thead>
            <tbody>
              {data.products.map((p) => (
                <tr key={p._id}>
                  <td><img className="thumb" src={imageUrl(p.image)} alt={p.name} /></td>
                  <td>{p.name}</td><td>{p.category?.name || '—'}</td><td>{money(p.price)}</td>
                  <td><StockLabel stock={p.stock} /></td>
                  <td className="actions">
                    <button className="btn btn-sm btn-ghost" onClick={() => setModal(p)}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => remove(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <ProductForm
          product={modal === 'new' ? null : modal}
          categories={cats.data?.categories || []}
          onClose={() => setModal(null)}
          onDone={() => { setModal(null); reload(); }}
        />
      )}
    </>
  );
}
