import { ArrowUpRight, Boxes } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Asset } from '../../lib/api';
import { Badge } from '../ui/badge';

interface ProductCardProps {
  asset: Asset;
  index: number;
}

export default function ProductCard({ asset, index }: ProductCardProps) {
  return (
    <Link
      className="product-card"
      to={`/products/${encodeURIComponent(asset.id)}`}
      style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}
    >
      <div className="product-image-wrap">
        {asset.imageUrl ? (
          <img
            src={asset.imageUrl}
            alt={asset.name}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="image-placeholder">
            <Boxes size={28} />
          </div>
        )}
        <span className="image-index">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="card-open">
          <ArrowUpRight size={16} />
        </span>
      </div>
      <div className="product-card-meta">
        <div>
          <h2>{asset.name}</h2>
          <p>{asset.project || 'Studio collection'}</p>
        </div>
        <Badge
          variant={
            asset.status?.toLowerCase() === 'failed' ? 'destructive' : 'outline'
          }
        >
          {asset.status || 'ARCHIVED'}
        </Badge>
      </div>
    </Link>
  );
}
