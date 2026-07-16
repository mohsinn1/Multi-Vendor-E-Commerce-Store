import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_URL } from '../../../stores/authStore'
import { useAuth } from '../../../stores/authStore'
import { Plus, Trash2, ArrowLeft } from 'lucide-react'

function ProductEditor() {
  const { token } = useAuth()
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  // Form states
  const [title, setTitle] = useState('')
  const [brand, setBrand] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [description, setDescription] = useState('')
  
  // Single Variant + Offer setup
  const [variantName, setVariantName] = useState('Default')
  const [sku, setSku] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [shippingFee, setShippingFee] = useState('0.00')
  const [shippingTime, setShippingTime] = useState('3')
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_URL}categories/`)
      if (response.ok) {
        const data = await response.json()
        setCategories(data)
        if (data.length > 0) {
          setCategoryId(data[0].id)
        }
      }
    } catch (err) {
      console.error("Failed to load categories", err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')

    try {
      // 1. Create Product
      const productResponse = await fetch(`${API_URL}products/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          brand,
          category: parseInt(categoryId),
          description,
          attributes: {}
        })
      })

      if (!productResponse.ok) {
        const errData = await productResponse.json()
        throw new Error(errData.detail || "Failed to create product registry.")
      }

      const createdProduct = await productResponse.json()

      // 2. Create Variant
      const variantResponse = await fetch(`${API_URL}variants/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          product: createdProduct.id,
          name: variantName,
          sku: sku || `SKU-${Date.now()}`
        })
      })

      if (!variantResponse.ok) {
        const errData = await variantResponse.json()
        throw new Error(errData.detail || "Failed to create product variant.")
      }

      const createdVariant = await variantResponse.json()

      // 3. Create Offer
      const offerResponse = await fetch(`${API_URL}offers/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          variant: createdVariant.id,
          price: price,
          stock: parseInt(stock),
          shipping_fee: shippingFee,
          shipping_time_days: parseInt(shippingTime)
        })
      })

      if (!offerResponse.ok) {
        const errData = await offerResponse.json()
        throw new Error(errData.detail || "Failed to create product offer.")
      }

      alert("Merchandise successfully listed in the market catalog!")
      navigate('/seller/catalog')
    } catch (err) {
      setError(err.message || "Something went wrong.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        LOADING CREATIVE COCKPIT...
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      
      {/* Back button */}
      <div>
        <button onClick={() => navigate('/seller/catalog')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
          <ArrowLeft size={16} /> <span className="label-caps">Return to Inventory</span>
        </button>
      </div>

      <header style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textTransform: 'uppercase' }}>List New Merchandise</h1>
        <p className="label-caps" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Establish a new product details sheet and catalog offer</p>
      </header>

      {error && (
        <div className="crate-cell" style={{ borderColor: 'var(--error)', backgroundColor: 'var(--bg-surface-low)', color: 'var(--error)', padding: '1rem' }}>
          {error}
        </div>
      )}

      {/* Main split grid */}
      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>
        
        {/* Left Column: Product Specifications (7 cols) */}
        <div style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)' }}>
            <h2 className="label-caps" style={{ fontSize: '14px', borderBottom: '1px solid var(--primary)', paddingBottom: '0.5rem', marginBottom: '1.5rem', color: 'var(--secondary)' }}>
              1. Product Registry
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label className="label-caps">Product Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  required 
                  style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none' }}
                  placeholder="e.g. Speckled Matte Mug"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Brand / Maker</label>
                  <input 
                    type="text" 
                    value={brand} 
                    onChange={(e) => setBrand(e.target.value)} 
                    required 
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none' }}
                    placeholder="e.g. Studio Klay"
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Category Node</label>
                  <select 
                    value={categoryId} 
                    onChange={(e) => setCategoryId(e.target.value)}
                    required
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none' }}
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label className="label-caps">Description</label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  required 
                  rows={6}
                  style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none', resize: 'vertical' }}
                  placeholder="Provide detailed material descriptions and craft specs..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Variant & Stock configuration (5 cols) */}
        <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)' }}>
            <h2 className="label-caps" style={{ fontSize: '14px', borderBottom: '1px solid var(--primary)', paddingBottom: '0.5rem', marginBottom: '1.5rem', color: 'var(--secondary)' }}>
              2. Variant & Stock Offer
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Variant Name</label>
                  <input 
                    type="text" 
                    value={variantName} 
                    onChange={(e) => setVariantName(e.target.value)} 
                    required 
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none' }}
                    placeholder="e.g. Standard, Small, Black"
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Variant SKU</label>
                  <input 
                    type="text" 
                    value={sku} 
                    onChange={(e) => setSku(e.target.value)} 
                    required 
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none', fontFamily: 'var(--font-mono)' }}
                    placeholder="e.g. KLY-SM-MUG"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Offer Price (Rs.)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={price} 
                    onChange={(e) => setPrice(e.target.value)} 
                    required 
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none', fontFamily: 'var(--font-mono)' }}
                    placeholder="0.00"
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Initial Stock</label>
                  <input 
                    type="number" 
                    value={stock} 
                    onChange={(e) => setStock(e.target.value)} 
                    required 
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none', fontFamily: 'var(--font-mono)' }}
                    placeholder="10"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Shipping Fee (Rs.)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={shippingFee} 
                    onChange={(e) => setShippingFee(e.target.value)} 
                    required 
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none', fontFamily: 'var(--font-mono)' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Est. Days</label>
                  <input 
                    type="number" 
                    value={shippingTime} 
                    onChange={(e) => setShippingTime(e.target.value)} 
                    required 
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none', fontFamily: 'var(--font-mono)' }}
                  />
                </div>
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-add-product" 
            disabled={isSubmitting}
            style={{ padding: '1.25rem', backgroundColor: 'var(--primary)', color: 'var(--bg-secondary)', cursor: 'pointer' }}
          >
            <span className="label-caps">{isSubmitting ? 'Submitting Specifications...' : 'Confirm Listing'}</span>
          </button>
        </div>

      </form>
    </div>
  )
}

export default ProductEditor
