import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts, getCategories } from '../../api/products';
import ProductCard from '../../components/ui/ProductCard';
import { FiSearch, FiX, FiFilter, FiShoppingBag } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import './ShopPage.css';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts]         = useState([]);
  const [categories, setCategories]     = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState('');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || null);
  const [sidebarOpen, setSidebarOpen]   = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      else if (activeCategory) params.categoryId = activeCategory;
      const res = await getProducts(params);
      setProducts(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [search, activeCategory]);

  useEffect(() => {
    getCategories().then(r => setCategories(r.data.data || []));
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchProducts, 280);
    return () => clearTimeout(t);
  }, [fetchProducts]);

  const handleCategory = (catId) => {
    const next = catId === activeCategory ? null : catId;
    setActiveCategory(next);
    setSearch('');
    if (next) setSearchParams({ category: next });
    else setSearchParams({});
    setSidebarOpen(false);
  };

  const clearFilters = () => {
    setActiveCategory(null);
    setSearch('');
    setSearchParams({});
  };

  const activeCatName = categories.find(c => String(c.id) === String(activeCategory))?.name;

  return (
    <div className="shop-page">
      {/* ── Hero bar ─────────────────────────────────────────── */}
      <div className="shop-hero-bar">
        <div className="sf-container">
          <h1 className="shop-hero-title">Fresh Groceries</h1>
          <p className="shop-hero-sub">Order by 7:30 PM — delivered tomorrow morning, 6–9 AM</p>

          <div className="sf-search" role="search">
            <span className="sf-search-icon" aria-hidden="true"><FiSearch size={17} /></span>
            <input
              type="search"
              className="sf-search-input"
              placeholder="Search vegetables, fruits, dairy..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="Search products"
            />
            {search && (
              <button
                className="sf-search-clear"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <FiX size={12} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Body ─────────────────────────────────────────────── */}
      <div className="sf-container shop-body">
        {/* Sidebar */}
        <aside
          className={`shop-sidebar ${sidebarOpen ? 'sidebar-mobile-open' : ''}`}
          aria-label="Product categories"
        >
          <div className="sidebar-heading">
            <span>Categories</span>
            {activeCategory && (
              <button className="sidebar-clear" onClick={clearFilters} aria-label="Clear category filter">
                <FiX size={12} /> Clear
              </button>
            )}
          </div>
          <div className="sidebar-cats">
            <button
              className={`cat-btn ${!activeCategory ? 'active' : ''}`}
              onClick={() => handleCategory(null)}
            >
              All Products
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`cat-btn ${String(activeCategory) === String(cat.id) ? 'active' : ''}`}
                onClick={() => handleCategory(String(cat.id))}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </aside>

        {/* Products */}
        <main className="shop-main" aria-label="Products">
          <div className="shop-toolbar">
            <div className="results-count" aria-live="polite">
              {loading
                ? 'Loading...'
                : `${products.length} product${products.length !== 1 ? 's' : ''}${activeCatName ? ` in ${activeCatName}` : ''}${search ? ` for "${search}"` : ''}`
              }
            </div>
            <button
              className="btn btn-ghost btn-sm mobile-filter-btn"
              onClick={() => setSidebarOpen(v => !v)}
              aria-expanded={sidebarOpen}
            >
              <FiFilter size={15} />
              {activeCategory ? activeCatName : 'Filter'}
            </button>
          </div>

          {loading ? (
            <div className="shop-grid" aria-busy="true">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
                  <div className="skeleton" style={{ aspectRatio: '4/3' }} />
                  <div style={{ padding: '0.875rem', background: 'var(--color-surface)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div className="skeleton" style={{ height: '0.6rem', width: '35%', borderRadius: '3px' }} />
                    <div className="skeleton" style={{ height: '0.9rem', width: '70%', borderRadius: '3px' }} />
                    <div className="skeleton" style={{ height: '0.7rem', width: '50%', borderRadius: '3px', marginTop: '0.25rem' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <FiShoppingBag size={48} aria-hidden="true" />
              <h3>No products found</h3>
              <p>Try a different search term or browse all categories.</p>
              <button className="btn btn-primary mt-4" onClick={clearFilters}>
                Browse All
              </button>
            </div>
          ) : (
            <div className="shop-grid">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
