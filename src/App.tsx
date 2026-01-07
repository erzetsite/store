import { useState, useEffect, useMemo } from 'react';
import './App.css';
import { Product } from './types';

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    fetch('/api/products')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch products');
        return res.json();
      })
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.kategori).filter(Boolean));
    return Array.from(cats);
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = products;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(p => 
        p.nama.toLowerCase().includes(q) || 
        p.deskripsi.toLowerCase().includes(q)
      );
    }

    if (categoryFilter) {
      result = result.filter(p => p.kategori === categoryFilter);
    }

    result.sort((a, b) => {
      if (sortOrder === 'asc') return a.harga - b.harga;
      return b.harga - a.harga;
    });

    return result;
  }, [products, search, categoryFilter, sortOrder]);

  if (loading) return <div className="loading">Loading Products...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="app-container">
      <header className="header">
        <h1>Store Catalog</h1>
        <div className="controls">
          <input 
            type="text" 
            placeholder="Search products..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field"
          />
          
          <select 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input-field"
          >
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <select 
            value={sortOrder} 
            onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
            className="input-field"
          >
            <option value="asc">Price: Low to High</option>
            <option value="desc">Price: High to Low</option>
          </select>
        </div>
      </header>

      <main className="product-grid">
        {filteredProducts.map(product => (
          <div 
            key={product.id} 
            className="product-card"
            onClick={() => setSelectedProduct(product)}
          >
            <img 
              src={product.url_image || 'https://placehold.co/300x200?text=No+Image'} 
              alt={product.nama} 
              className="card-image" 
              loading="lazy"
            />
            <div className="card-content">
              <span className="card-category">{product.kategori}</span>
              <h3 className="card-title">{product.nama}</h3>
              <div className="card-price">
                Rp {product.harga.toLocaleString('id-ID')}
              </div>
            </div>
          </div>
        ))}
      </main>

      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedProduct(null)}>&times;</button>
            
            <div className="modal-image-container">
               <img 
                src={selectedProduct.url_image || 'https://placehold.co/600x400?text=No+Image'} 
                alt={selectedProduct.nama} 
                className="detail-image"
              />
            </div>
           
            <div className="modal-details">
              <h2>{selectedProduct.nama}</h2>
              <span className="card-category">{selectedProduct.kategori}</span>
              <p style={{ fontSize: '1.5rem', color: '#2ecc71', fontWeight: 'bold', margin: '1rem 0' }}>
                Rp {selectedProduct.harga.toLocaleString('id-ID')}
              </p>
              <p><strong>Stock:</strong> {selectedProduct.stok}</p>
              <p>{selectedProduct.deskripsi}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;