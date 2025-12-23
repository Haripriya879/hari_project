
import React from 'react';
import { ProductDetection } from '../types';

interface ProductCardProps {
  product: ProductDetection;
  onView: (url: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onView }) => {
  return (
    <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 hover:border-yellow-400 transition-colors cursor-pointer group" onClick={() => onView(product.shoppingUrl)}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-slate-100">{product.label}</h3>
        <span className="text-yellow-400 text-xs">Featured</span>
      </div>
      <p className="text-xs text-slate-400 mb-3 line-clamp-1">Click to view on shop</p>
      <button 
        className="w-full bg-slate-700 group-hover:bg-yellow-400 group-hover:text-black py-2 rounded text-xs font-bold transition-colors uppercase tracking-wider"
      >
        Buy Now
      </button>
    </div>
  );
};

export default ProductCard;
