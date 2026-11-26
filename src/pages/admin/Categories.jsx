import { useState } from 'react';
import api, { errMsg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/Spinner';
import Empty from '../../components/Empty';
import { dateTime } from '../../services/format';

export default function Categories() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch('/categories');
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(null); // { id, name }
  const [busy, setBusy] = useState(false);

  const add = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return toast.error('Category name must be at least 2 characters');
    setBusy(true);
    try { await api.post('/categories', { name }); setName(''); toast.success('Category added'); reload(); }
    catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  };

  const saveEdit = async () => {
    try { await api.put(`/categories/${editing.id}`, { name: editing.name }); setEditing(null); toast.success('Category updated'); reload(); }
    catch (err) { toast.error(errMsg(err)); }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try { await api.delete(`/categories/${c._id}`); toast.success('Category deleted'); reload(); }
    catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      <h1>Categories</h1>
      <form className="card row gap wrap inline-form" onSubmit={add}>
        <input placeholder="New category name" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn btn-primary" disabled={busy}>Add category</button>
      </form>

      {loading ? <Spinner /> : error ? <p className="alert error">{error}</p> : data.categories.length === 0 ? (
        <Empty title="No categories yet" text="Add your first category above." />
      ) : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Created</th><th>Updated</th><th /></tr></thead>
            <tbody>
              {data.categories.map((c) => (
                <tr key={c._id}>
                  <td>
                    {editing?.id === c._id
                      ? <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} autoFocus />
                      : c.name}
                  </td>
                  <td>{dateTime(c.createdAt)}</td><td>{dateTime(c.updatedAt)}</td>
                  <td className="actions">
                    {editing?.id === c._id ? (
                      <>
                        <button className="btn btn-sm btn-primary" onClick={saveEdit}>Save</button>
                        <button className="btn btn-sm btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-sm btn-ghost" onClick={() => setEditing({ id: c._id, name: c.name })}>Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => remove(c)}>Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
