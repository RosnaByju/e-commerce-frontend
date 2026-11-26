import { Link } from 'react-router-dom';
import { imageUrl, money } from '../services/format';
import StockLabel from './StockLabel';

export default function ProductCard({ product }) {
  return (
    <Link to={`/products/${product._id}`} className="product-card">
      <div className="product-img"><img src={imageUrl(product.image)} alt={product.name} loading="lazy" /></div>
      <div className="product-info">
        <span className="muted small">{product.category?.name || 'Uncategorised'}</span>
        <h3>{product.name}</h3>
        <div className="row between">
          <strong className="price">{money(product.price)}</strong>
          <StockLabel stock={product.stock} />
        </div>
      </div>
    </Link>
  );
}
