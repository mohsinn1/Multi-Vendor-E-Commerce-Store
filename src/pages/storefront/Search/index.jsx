import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { API_URL } from '../../../stores/authStore'
import { Search as SearchIcon, SlidersHorizontal } from 'lucide-react'

function SearchPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [offers, setOffers] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [loading, setLoading] = useState(true)

  // Filters State
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedBrand, setSelectedBrand] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sortBy, setSortBy] = useState('relevance')

  const location = useLocation()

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
        console.error("Failed to load search data", err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  // Parse URL query params and filter products accordingly
  useEffect(() => {
    if (products.length === 0) return

    const params = new URLSearchParams(location.search)
    const query = params.get('q') || ''
    const categoryParam = params.get('category') || ''
    const vendorParam = params.get('vendor') || ''

    let result = [...products]

    // Search query filter
    if (query) {
      result = result.filter(p => 
        p.title.toLowerCase().includes(query.toLowerCase()) || 
        p.description.toLowerCase().includes(query.toLowerCase()) ||
        p.brand.toLowerCase().includes(query.toLowerCase())
      )
    }

    // Category filter
    if (categoryParam || selectedCategory) {
      const activeCat = categoryParam || selectedCategory
      const catObj = categories.find(c => c.name === activeCat)
      if (catObj) {
        result = result.filter(p => p.category === catObj.id)
      }
    }

    // Vendor filter
    if (vendorParam || selectedBrand) {
      const activeVendor = vendorParam || selectedBrand
      result = result.filter(p => p.brand.toLowerCase() === activeVendor.toLowerCase())
    }

    // Max Price filter
    if (maxPrice) {
      result = result.filter(p => {
        const price = getProductPrice(p.id)
        return price ? parseFloat(price) <= parseFloat(maxPrice) : true
      })
    }

    // Sort items
    if (sortBy === 'price-low') {
      result.sort((a, b) => parseFloat(getProductPrice(a.id) || 0) - parseFloat(getProductPrice(b.id) || 0))
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => parseFloat(getProductPrice(b.id) || 0) - parseFloat(getProductPrice(a.id) || 0))
    }

    setFilteredProducts(result)
  }, [location.search, products, selectedCategory, selectedBrand, maxPrice, sortBy, categories])

  const getProductPrice = (productId) => {
    const productOffers = offers.filter(o => o.variant_name && o.product_title && products.find(p => p.id === productId)?.title === o.product_title)
    if (productOffers.length === 0) return null
    const prices = productOffers.map(o => parseFloat(o.price))
    return Math.min(...prices).toFixed(2)
  }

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

  // Get list of unique brands for filters
  const uniqueBrands = [...new Set(products.map(p => p.brand))].filter(Boolean)

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        FILTERING MARKET PRODUCTS...
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', maxWidth: '1400px', margin: '0 auto', padding: '2rem', paddingBottom: '5rem' }}>
      
      {/* Search Meta Header */}
      <div style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', textTransform: 'uppercase' }}>Market Catalog</h1>
          <p className="label-caps" style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Showing {filteredProducts.length} results
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <label className="label-caps" style={{ fontSize: '11px' }}>Sort By</label>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            style={{ padding: '0.5rem', border: '1px solid var(--primary)', background: 'var(--bg-secondary)', outline: 'none' }}
          >
            <option value="relevance">Relevance</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Main Split Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }} className="search-layout-grid">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>
            
            {/* Left Sidebar Filter Section */}
            <aside className="crate-cell" style={{ gridColumn: 'span 3', padding: '1.5rem', height: 'fit-content', display: 'flex', flexDirection: 'column', gap: '2rem' }} id="search-sidebar-filter">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--primary)', paddingBottom: '0.5rem' }}>
                <SlidersHorizontal size={18} />
                <h3 className="label-caps" style={{ fontSize: '14px' }}>Filters</h3>
              </div>

              {/* Category Filter */}
              <div>
                <h4 className="label-caps" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>Categories</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <button 
                    type="button"
                    onClick={() => setSelectedCategory('')}
                    className="crate-cell label-caps"
                    style={{
                      padding: '0.5rem',
                      cursor: 'pointer',
                      fontSize: '11px',
                      textAlign: 'left',
                      width: '100%',
                      backgroundColor: selectedCategory === '' ? 'var(--secondary)' : 'var(--bg-primary)',
                      color: selectedCategory === '' ? 'var(--bg-secondary)' : 'var(--text-primary)',
                      border: '1px solid var(--primary)',
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    All Categories
                  </button>
                  {categories.map(cat => (
                    <button 
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.name)}
                      className="crate-cell label-caps"
                      style={{
                        padding: '0.5rem',
                        cursor: 'pointer',
                        fontSize: '11px',
                        textAlign: 'left',
                        width: '100%',
                        backgroundColor: selectedCategory === cat.name ? 'var(--secondary)' : 'var(--bg-primary)',
                        color: selectedCategory === cat.name ? 'var(--bg-secondary)' : 'var(--text-primary)',
                        border: '1px solid var(--primary)',
                        transition: 'all var(--transition-fast)'
                      }}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Brand/Seller Filter */}
              <div>
                <h4 className="label-caps" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>Seller Brands</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <button 
                    type="button"
                    onClick={() => setSelectedBrand('')}
                    className="crate-cell label-caps"
                    style={{
                      padding: '0.5rem',
                      cursor: 'pointer',
                      fontSize: '11px',
                      textAlign: 'left',
                      width: '100%',
                      backgroundColor: selectedBrand === '' ? 'var(--secondary)' : 'var(--bg-primary)',
                      color: selectedBrand === '' ? 'var(--bg-secondary)' : 'var(--text-primary)',
                      border: '1px solid var(--primary)',
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    All Brands
                  </button>
                  {uniqueBrands.map(brand => (
                    <button 
                      key={brand}
                      type="button"
                      onClick={() => setSelectedBrand(brand)}
                      className="crate-cell label-caps"
                      style={{
                        padding: '0.5rem',
                        cursor: 'pointer',
                        fontSize: '11px',
                        textAlign: 'left',
                        width: '100%',
                        backgroundColor: selectedBrand === brand ? 'var(--secondary)' : 'var(--bg-primary)',
                        color: selectedBrand === brand ? 'var(--bg-secondary)' : 'var(--text-primary)',
                        border: '1px solid var(--primary)',
                        transition: 'all var(--transition-fast)'
                      }}
                    >
                      {brand}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Cap Filter */}
              <div>
                <h4 className="label-caps" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>Max Price</h4>
                <input 
                  type="number" 
                  value={maxPrice} 
                  onChange={(e) => setMaxPrice(e.target.value)} 
                  placeholder="Enter max price ($)" 
                  style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--primary)', background: 'var(--bg-secondary)', outline: 'none', fontFamily: 'var(--font-mono)' }}
                />
              </div>

              {/* Clear Filters Button */}
              <button 
                onClick={() => { setSelectedCategory(''); setSelectedBrand(''); setMaxPrice(''); }}
                className="btn-add-product"
                style={{ padding: '0.5rem', cursor: 'pointer' }}
              >
                <span className="label-caps">Clear All</span>
              </button>
            </aside>

            {/* Right Feed Grid Section */}
            <section style={{ gridColumn: 'span 9' }} id="search-results-feed">
              {filteredProducts.length === 0 ? (
                <div className="crate-cell" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)' }}>
                  No offerings match the active filter criteria. Check your spelling or reset filters.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 260px)', gap: '2rem', justifyContent: 'center' }}>
                  {filteredProducts.map(product => {
                    const price = getProductPrice(product.id)
                    return (
                      <Link 
                        key={product.id}
                        to={`/product/${product.id}`}
                        className="crate-cell" 
                        style={{ width: '260px', textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column' }}
                      >
                        <div style={{ width: '100%', height: '260px', borderBottom: '1px solid var(--primary)', backgroundColor: 'var(--bg-tertiary)', position: 'relative', overflow: 'hidden' }}>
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
                          <div style={{ paddingRight: '75px' }}>
                            <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{getCategoryName(product.category)}</span>
                            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', color: 'var(--primary)', marginTop: '0.25rem', lineHeight: '1.2', height: '38px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical' }}>{product.title}</h3>
                            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{product.brand}</p>
                          </div>
                          {price && (
                            <div className="hard-shadow" style={{ position: 'absolute', bottom: '16px', right: '16px', backgroundColor: 'var(--secondary)', color: 'var(--bg-secondary)', padding: '0.4rem 0.8rem', border: '2px solid var(--primary)', fontWeight: 'bold', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                              ${price}
                            </div>
                          )}
                        </div>
                      </Link>
                    )
                  })}
                </div>
              )}
            </section>

          </div>
        </div>
      </div>
    </div>
  )
}

export default SearchPage
