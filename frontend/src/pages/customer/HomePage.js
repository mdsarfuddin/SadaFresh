import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts, getCategories } from '../../api/products';
import ProductCard from '../../components/ui/ProductCard';
import { FiArrowRight, FiTruck, FiClock, FiCheckCircle, FiStar } from 'react-icons/fi';
import './HomePage.css';

const CATEGORIES_EMOJI = {
  'Vegetables':     '🥦',
  'Fruits':         '🍎',
  'Leafy Greens':   '🥬',
  'Dairy':          '🥛',
  'Grains & Pulses':'🌾',
  'Spices & Masala':'🌶️',
};

const PROMISES = [
  { icon: '🌱', title: 'Farm Sourced Daily',    desc: 'Every item is procured fresh after your order is placed — no warehouse storage, ever.' },
  { icon: '⏰', title: 'Morning Delivery',       desc: 'We deliver between 6:00 AM – 9:00 AM the next morning, when freshness is at its peak.' },
  { icon: '✅', title: 'Quality Checked',        desc: 'Every item is hand-inspected before packing. If it's not good enough for us, it's not delivered to you.' },
  { icon: '💚', title: 'Transparent Pricing',   desc: 'Prices updated daily based on market rates. No hidden charges, no markups.' },
];

const PRODUCE = ['🥦', '🍅', '🥕', '🌽', '🍃', '🧅', '🫑', '🥬'];

export default function HomePage() {
  const [featured, setFeatured]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    Promise.all([getProducts(), getCategories()])
      .then(([pRes, cRes]) => {
        setFeatured((pRes.data.data || []).slice(0, 8));
        setCategories(cRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="home-page">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="hero" aria-label="Hero">
        <div className="hero-bg" aria-hidden="true" />
        <div className="hero-noise" aria-hidden="true" />

        <div className="hero-produce" aria-hidden="true">
          <div className="hero-produce-grid">
            {PRODUCE.map((emoji, i) => (
              <div key={i} className="produce-item" style={{ animationDelay: `${i * 0.07}s` }}>
                {emoji}
              </div>
            ))}
          </div>
        </div>

        <div className="sf-container hero-content">
          <div className="hero-eyebrow">
            Serving Salt Lake &amp; New Town, Kolkata
          </div>

          <h1 className="hero-title">
            Freshness
            <span className="hero-title-accent">Redefined.</span>
          </h1>

          <p className="hero-subtitle">
            Farm-fresh essentials, beautifully delivered to your door every morning — before your day begins.
          </p>

          <div className="hero-cta">
            <Link to="/shop" className="btn btn-primary btn-xl">
              Shop Fresh <FiArrowRight />
            </Link>
            <Link to="/register" className="btn" style={{ background: 'rgba(255,255,255,.1)', color: '#fff', border: '1.5px solid rgba(255,255,255,.2)' }}>
              Create Account
            </Link>
          </div>

          <div className="hero-stats" aria-label="Key facts">
            <div className="hero-stat">
              <span className="hero-stat-num">100%</span>
              <span className="hero-stat-label">Farm Sourced</span>
            </div>
            <div className="hero-stat-sep" aria-hidden="true" />
            <div className="hero-stat">
              <span className="hero-stat-num">6–9 AM</span>
              <span className="hero-stat-label">Delivery Window</span>
            </div>
            <div className="hero-stat-sep" aria-hidden="true" />
            <div className="hero-stat">
              <span className="hero-stat-num">Zero</span>
              <span className="hero-stat-label">Hidden Charges</span>
            </div>
            <div className="hero-stat-sep" aria-hidden="true" />
            <div className="hero-stat">
              <span className="hero-stat-num">Daily</span>
              <span className="hero-stat-label">Price Updates</span>
            </div>
          </div>
        </div>

        <div className="hero-scroll-hint" aria-hidden="true">
          <div className="scroll-line" />
          <span>Scroll</span>
        </div>
      </section>

      {/* ── Order Window Strip ────────────────────────────────── */}
      <section className="ow-strip" aria-label="Ordering information">
        <div className="sf-container ow-inner">
          <div className="ow-info">
            <div className="ow-item">
              <div className="ow-icon-wrap" aria-hidden="true"><FiClock /></div>
              <div>
                <div className="ow-item-label">Order Window</div>
                <div className="ow-item-value">9:30 AM – 7:30 PM</div>
              </div>
            </div>
            <div className="ow-item">
              <div className="ow-icon-wrap" aria-hidden="true"><FiTruck /></div>
              <div>
                <div className="ow-item-label">Delivery Slot</div>
                <div className="ow-item-value">Tomorrow 6:00 – 9:00 AM</div>
              </div>
            </div>
            <div className="ow-item">
              <div className="ow-icon-wrap" aria-hidden="true"><FiStar /></div>
              <div>
                <div className="ow-item-label">Payment by</div>
                <div className="ow-item-value">7:45 PM via PhonePe</div>
              </div>
            </div>
          </div>
          <Link to="/shop" className="btn btn-primary btn-sm">
            Order Now <FiArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* ── Categories ───────────────────────────────────────── */}
      <section className="page-section category-section" aria-labelledby="categories-heading">
        <div className="sf-container">
          <div style={{ marginBottom: 'clamp(1.75rem,3vw,2.5rem)' }}>
            <div className="sf-eyebrow section-eyebrow">Browse</div>
            <h2 className="section-title" id="categories-heading">Shop by Category</h2>
            <p className="section-subtitle" style={{ marginBottom: 0 }}>
              Everything your kitchen needs, sourced and delivered fresh.
            </p>
          </div>
          <div className="category-scroll">
            {categories.map(cat => (
              <Link
                to={`/shop?category=${cat.id}`}
                key={cat.id}
                className="category-card"
              >
                <div className="category-icon-wrap" aria-hidden="true">
                  {CATEGORIES_EMOJI[cat.name] || '🛒'}
                </div>
                <div className="category-name">{cat.name}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Products ─────────────────────────────────── */}
      <section className="page-section featured-section" aria-labelledby="featured-heading">
        <div className="sf-container">
          <div className="featured-header">
            <div>
              <div className="sf-eyebrow section-eyebrow">Today's Selection</div>
              <h2 className="section-title" id="featured-heading" style={{ marginBottom: 0 }}>
                Fresh Today
              </h2>
            </div>
            <Link to="/shop" className="btn btn-ghost btn-sm">
              View all <FiArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="products-grid" aria-busy="true" aria-label="Loading products">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden' }}>
                  <div className="skeleton" style={{ aspectRatio: '4/3' }} />
                  <div style={{ padding: '1rem', background: 'var(--color-surface)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div className="skeleton" style={{ height: '0.75rem', width: '40%', borderRadius: '4px' }} />
                    <div className="skeleton" style={{ height: '1rem', width: '75%', borderRadius: '4px' }} />
                    <div className="skeleton" style={{ height: '0.75rem', width: '55%', borderRadius: '4px', marginTop: '0.25rem' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="products-grid">
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── Farm-to-Table Story ───────────────────────────────── */}
      <section className="page-section story-section" aria-labelledby="story-heading">
        <div className="sf-container">
          <div className="story-inner">
            <div>
              <div className="sf-eyebrow section-eyebrow" style={{ color: 'var(--color-accent-400)' }}>
                How It Works
              </div>
              <h2 className="section-title" id="story-heading" style={{ color: '#fff', marginBottom: 'var(--space-3)' }}>
                Farm to Your Door
              </h2>
              <p className="section-subtitle" style={{ color: 'rgba(255,255,255,.5)', marginBottom: 'clamp(1.5rem,3vw,2.5rem)' }}>
                A simple, transparent process designed around your morning routine.
              </p>
              <div className="story-steps">
                {[
                  { n: '01', t: 'Browse & Add to Cart',    d: 'Shop fresh vegetables, fruits, dairy and more at transparent daily prices.' },
                  { n: '02', t: 'Order by 7:30 PM',        d: 'Place or edit your order anytime between 9:30 AM and 7:30 PM today.' },
                  { n: '03', t: 'Pay via PhonePe',         d: 'Scan our QR code and confirm payment by 7:45 PM.' },
                  { n: '04', t: 'Receive Fresh Groceries', d: 'We source at dawn, pack carefully, and deliver before 9:00 AM.' },
                ].map(step => (
                  <div key={step.n} className="story-step">
                    <div className="story-step-num">{step.n}</div>
                    <div>
                      <div className="story-step-title">{step.t}</div>
                      <div className="story-step-desc">{step.d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="story-visual" aria-hidden="true">
              <div className="story-card">
                <div className="story-card-label">Daily Orders</div>
                <div className="story-card-stat">Dawn</div>
                <div className="story-card-sub">sourced every morning</div>
              </div>
              <div className="story-card">
                <div className="story-card-label">Quality Check</div>
                <div className="story-card-stat">100%</div>
                <div className="story-card-sub">items inspected before packing</div>
              </div>
              <div className="story-card">
                <div className="story-card-label">Delivery Window</div>
                <div className="story-card-stat">3 hrs</div>
                <div className="story-card-sub">6:00 AM to 9:00 AM</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Promise ───────────────────────────────────────────── */}
      <section className="page-section promise-section" aria-labelledby="promise-heading">
        <div className="sf-container">
          <div style={{ textAlign: 'center', marginBottom: 'clamp(1.75rem,4vw,3rem)' }}>
            <div className="sf-eyebrow section-eyebrow">Why SadaFresh</div>
            <h2 className="section-title" id="promise-heading">Our Commitment</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              We compete on freshness and trust, not just speed.
            </p>
          </div>
          <div className="promise-grid">
            {PROMISES.map((p, i) => (
              <div key={i} className="promise-card">
                <div className="promise-icon" aria-hidden="true">{p.icon}</div>
                <div className="promise-title">{p.title}</div>
                <div className="promise-desc">{p.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Payment Info ─────────────────────────────────────── */}
      <section className="page-section payment-section" aria-labelledby="payment-heading">
        <div className="sf-container">
          <div className="payment-inner">
            <div>
              <div className="sf-eyebrow section-eyebrow">Payment</div>
              <h2 className="section-title" id="payment-heading">Simple QR Payment</h2>
              <p style={{ color: 'var(--color-text-3)', lineHeight: 1.7, marginBottom: 0 }}>
                After your order locks at 7:30 PM, scan our PhonePe QR and confirm payment by 7:45 PM. Our team verifies within minutes.
              </p>
              <div className="payment-steps">
                {[
                  { n: '1', t: 'Order locks at <strong>7:30 PM</strong>' },
                  { n: '2', t: 'PhonePe QR shown on your order page' },
                  { n: '3', t: 'Pay and enter your <strong>UTR number</strong>' },
                  { n: '4', t: 'Admin verifies and <strong>confirms</strong> your order' },
                  { n: '5', t: 'Groceries sourced at dawn, delivered by 9 AM' },
                ].map(s => (
                  <div key={s.n} className="payment-step">
                    <div className="payment-step-num">{s.n}</div>
                    <div className="payment-step-text" dangerouslySetInnerHTML={{ __html: s.t }} />
                  </div>
                ))}
              </div>
            </div>
            <div className="qr-card" aria-label="PhonePe QR payment">
              <div className="qr-emoji" aria-hidden="true">📱</div>
              <div className="qr-brand">PhonePe QR</div>
              <div className="qr-id">sadafresh@ybl</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="page-section cta-section" aria-label="Call to action">
        <div className="sf-container">
          <div className="cta-inner">
            <div>
              <h2 className="cta-title">Ready for Fresh Groceries Tomorrow?</h2>
              <p className="cta-subtitle">
                Join families in Salt Lake and New Town who trust SadaFresh for their daily essentials.
              </p>
              <div className="cta-actions">
                <Link to="/register" className="btn btn-primary btn-lg">
                  Get Started — It's Free
                </Link>
                <Link to="/shop" className="btn btn-secondary btn-lg">
                  Browse Products
                </Link>
              </div>
            </div>
            <div className="cta-visual" aria-hidden="true">
              <div className="cta-produce">
                {['🥦', '🍎', '🥕', '🥛'].map((e, i) => (
                  <div key={i} className="cta-produce-item">{e}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
