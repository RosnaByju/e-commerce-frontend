import { useEffect, useState } from 'react';
import useFetch from '../../hooks/useFetch';
import ProductCard from '../../components/ProductCard';
import Spinner from '../../components/Spinner';
import Empty from '../../components/Empty';

export default function Home() {
  const [category, setCategory] = useState('');
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');

  // debounce the search box
  useEffect(() => {
    const t = setTimeout(() => setSearch(input.trim()), 350);
    return () => clearTimeout(t);
  }, [input]);

  const cats = useFetch('/categories');
  const { data, loading, error } = useFetch('/products', { category: category || undefined, search: search || undefined });
  const products = data?.products || [];

  return (
    <>
      <section className="hero">
        <h1>Everything you need, in stock and ready to order.</h1>
        <p>Browse the catalogue, filter by category and place your order in seconds.</p>
        <input className="search" type="search" placeholder="Search products by name" value={input} onChange={(e) => setInput(e.target.value)} />
      </section>

      <div className="chips">
        <button className={`chip ${!category ? 'active' : ''}`} onClick={() => setCategory('')}>All</button>
        {cats.data?.categories.map((c) => (
          <button key={c._id} className={`chip ${category === c._id ? 'active' : ''}`} onClick={() => setCategory(c._id)}>{c.name}</button>
        ))}
      </div>

      {loading ? <Spinner /> : error ? <p className="alert error">{error}</p> : products.length === 0 ? (
        <Empty title="No products found" text="Try a different search term or category." />
      ) : (
        <div className="grid">{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
      )}
    </>
  );
}
