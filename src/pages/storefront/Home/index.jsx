import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_URL, useAuth } from '../../../stores/authStore'
import { ArrowRight, Star } from 'lucide-react'

function Home() {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        navigate('/admin')
      } else if (user.role === 'vendor') {
        navigate('/seller')
      }
    }
  }, [isAuthenticated, user, navigate])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, catRes, offerRes] = await Promise.all([
          fetch(`${API_URL}products/`),
          fetch(`${API_URL}categories/`),
          fetch(`${API_URL}offers/`)
        ])
        
        if (prodRes.ok && catRes.ok && offerRes.ok) {
          const prods = await prodRes.json()
          const cats = await catRes.json()
          const offs = await offerRes.json()
          setProducts(prods)
          setCategories(cats)
          setOffers(offs)
        }
      } catch (err) {
        console.error("Failed to load storefront data", err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  // Find lowest price offer for a product
  const getProductPrice = (productId) => {
    const productOffers = offers.filter(o => o.variant_name && o.product_title && products.find(p => p.id === productId)?.title === o.product_title)
    if (productOffers.length === 0) return null
    const prices = productOffers.map(o => parseFloat(o.price))
    return Math.min(...prices).toFixed(2)
  }

  // Find category name by id
  const getCategoryName = (catId) => {
    return categories.find(c => c.id === catId)?.name || 'General'
  }

  const getProductImage = (product) => {
    if (!product || !product.images) return null
    let imgs = product.images
    if (typeof imgs === 'string') {
      try {
        imgs = JSON.parse(imgs)
      } catch (e) {
        if (imgs.startsWith('http')) return imgs
        return null
      }
    }
    if (Array.isArray(imgs) && imgs.length > 0) {
      return imgs[0]
    }
    return null
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        OPENING BAZAAR STALLS...
      </div>
    )
  }

  return (
    <div className="storefront-homepage" style={{ paddingBottom: '5rem' }}>
      {/* Marquee Banner */}
      <div style={{ backgroundColor: 'var(--primary)', color: 'var(--bg-secondary)', padding: '0.75rem 0', borderBottom: '2px solid var(--primary)', overflow: 'hidden', whiteSpace: 'nowrap' }}>
        <div style={{ display: 'inline-block', paddingLeft: '100%', animation: 'marquee 20s linear infinite', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: '14px' }}>
          ★ FLASH DEALS ★ CERAMICS 20% OFF ★ NEW COFFEE ROASTS ★ HANDWOVEN TEXTILES JUST IN ★ PHYSICAL MARKETS CONNECTED ★
        </div>
      </div>

      {/* Featured Vendor Lane */}
      <section className="vendor-lane" style={{ padding: '3rem 2rem', backgroundColor: 'var(--bg-surface-low)', borderBottom: '2px solid var(--primary)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '3rem', color: 'var(--primary)', textTransform: 'uppercase' }}>Studio Klay</h2>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '16px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Artisanal Ceramics & Pottery • <span style={{ color: 'var(--secondary)', fontWeight: 'bold' }}><Star size={16} fill="var(--secondary)" style={{ display: 'inline', verticalAlign: '-2px' }} /> 4.9 Trust Rating</span>
            </p>
          </div>
          <Link to="/search?vendor=Studio+Klay" className="btn-add-product" style={{ padding: '0.75rem 1.5rem', width: 'auto', textDecoration: 'none' }}>
            <span className="label-caps">Visit Storefront</span>
          </Link>
        </div>

        {/* Scrollable list of products */}
        <div style={{ display: 'flex', gap: '2rem', overflowX: 'auto', paddingBottom: '1.5rem' }}>
          {products.slice(0, 3).map(product => {
            const price = getProductPrice(product.id)
            return (
              <Link 
                key={product.id}
                to={`/product/${product.id}`}
                className="crate-cell" 
                style={{ width: '280px', flexShrink: 0, textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ width: '100%', height: '280px', borderBottom: '1px solid var(--primary)', backgroundColor: 'var(--bg-tertiary)', position: 'relative', overflow: 'hidden' }}>
                  {getProductImage(product) ? (
                    <img 
                      src={getProductImage(product)} 
                      alt={product.title} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                      [Image]
                    </div>
                  )}
                  <div className="label-caps" style={{ position: 'absolute', top: '10px', left: '10px', backgroundColor: 'var(--bg-secondary)', padding: '0.25rem 0.5rem', border: '1px solid var(--primary)', fontSize: '10px' }}>
                    Artisan
                  </div>
                </div>
                <div style={{ padding: '1rem', position: 'relative', height: '120px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div style={{ paddingRight: '80px' }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', color: 'var(--primary)', lineHeight: '1.2', height: '44px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical' }}>{product.title}</h3>
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{product.brand}</p>
                  </div>
                  {price && (
                    <div className="hard-shadow" style={{ position: 'absolute', bottom: '16px', right: '16px', backgroundColor: 'var(--secondary)', color: 'var(--bg-secondary)', padding: '0.4rem 0.8rem', border: '2px solid var(--primary)', fontWeight: 'bold', fontFamily: 'var(--font-mono)', fontSize: '14px' }}>
                      ${price}
                    </div>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Main Catalog Section */}
      <section style={{ padding: '4rem 2rem', maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', marginBottom: '2.5rem' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', textTransform: 'uppercase' }}>Market Offerings</h2>
          <Link to="/search" style={{ color: 'var(--secondary)', fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: 'bold', textDecoration: 'underline', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            Browse All <ArrowRight size={16} />
          </Link>
        </div>

        {/* Categories Bar */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
          {categories.map(cat => (
            <Link 
              key={cat.id} 
              to={`/search?category=${encodeURIComponent(cat.name)}`}
              className="crate-cell label-caps" 
              style={{ padding: '0.5rem 1rem', textDecoration: 'none', color: 'var(--text-primary)', fontSize: '11px', transition: 'all var(--transition-fast)' }}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        {/* Product Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 280px)', gap: '2.5rem', justifyContent: 'center' }}>
          {products.map(product => {
            const price = getProductPrice(product.id)
            return (
              <Link 
                key={product.id}
                to={`/product/${product.id}`}
                className="crate-cell" 
                style={{ width: '280px', textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ width: '100%', height: '280px', borderBottom: '1px solid var(--primary)', backgroundColor: 'var(--bg-tertiary)', position: 'relative', overflow: 'hidden' }}>
                  {getProductImage(product) ? (
                    <img 
                      src={getProductImage(product)} 
                      alt={product.title} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                      [Image]
                    </div>
                  )}
                </div>
                <div style={{ padding: '1rem', position: 'relative', height: '120px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div style={{ paddingRight: '80px' }}>
                    <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{getCategoryName(product.category)}</span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', color: 'var(--primary)', marginTop: '0.25rem', lineHeight: '1.2', height: '44px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical' }}>{product.title}</h3>
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{product.brand}</p>
                  </div>
                  {price && (
                    <div className="hard-shadow" style={{ position: 'absolute', bottom: '16px', right: '16px', backgroundColor: 'var(--secondary)', color: 'var(--bg-secondary)', padding: '0.4rem 0.8rem', border: '2px solid var(--primary)', fontWeight: 'bold', fontFamily: 'var(--font-mono)', fontSize: '14px' }}>
                      ${price}
                    </div>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default Home
