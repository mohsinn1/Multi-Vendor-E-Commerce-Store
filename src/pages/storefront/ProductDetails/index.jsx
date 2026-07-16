import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { API_URL } from '../../../stores/authStore'
import { useCart } from '../../../stores/cartStore'
import { ShoppingCart, Star, Shield, ArrowLeft } from 'lucide-react'

function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()

  const [product, setProduct] = useState(null)
  const [variants, setVariants] = useState([])
  const [offers, setOffers] = useState([])
  const [reviews, setReviews] = useState([])
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [selectedOffer, setSelectedOffer] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProductData = async () => {
      try {
        const prodRes = await fetch(`${API_URL}products/${id}/`)
        if (prodRes.ok) {
          const prodData = await prodRes.json()
          setProduct(prodData)
          setVariants(prodData.variants || [])
          
          // Fetch offers matching this product title
          const offerRes = await fetch(`${API_URL}offers/`)
          if (offerRes.ok) {
            const allOffers = await offerRes.json()
            const matchingOffers = allOffers.filter(o => o.product_title === prodData.title)
            setOffers(matchingOffers)
          }

          // Fetch reviews
          const reviewRes = await fetch(`${API_URL}reviews/?product=${id}`)
          if (reviewRes.ok) {
            const reviewData = await reviewRes.json()
            setReviews(reviewData)
          }
        }
      } catch (err) {
        console.error("Failed to fetch product details", err)
      } finally {
        setLoading(false)
      }
    }
    fetchProductData()
  }, [id])

  // Select initial variant and offer
  useEffect(() => {
    if (variants.length > 0) {
      setSelectedVariant(variants[0])
    }
  }, [variants])

  useEffect(() => {
    if (selectedVariant) {
      const variantOffers = offers.filter(o => o.variant === selectedVariant.id)
      if (variantOffers.length > 0) {
        // Default to lowest price offer
        const sorted = [...variantOffers].sort((a, b) => parseFloat(a.price) - parseFloat(b.price))
        setSelectedOffer(sorted[0])
      } else {
        setSelectedOffer(null)
      }
    }
  }, [selectedVariant, offers])

  const handleAddToCart = () => {
    if (selectedOffer) {
      addToCart(selectedOffer, quantity)
      alert("Added to manifest!")
    }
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
        RETRIEVING PRODUCT SHEET...
      </div>
    )
  }

  if (!product) {
    return (
      <div className="crate-cell" style={{ margin: '4rem auto', maxWidth: '600px', padding: '3rem', textAlign: 'center' }}>
        <p style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>Product not found in Bazaar record.</p>
        <button onClick={() => navigate('/')} className="btn-add-product" style={{ marginTop: '1.5rem', width: 'auto' }}>
          <span className="label-caps">Return to Market</span>
        </button>
      </div>
    )
  }

  const activeOffers = selectedVariant ? offers.filter(o => o.variant === selectedVariant.id) : []

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem', paddingBottom: '5rem' }}>
      
      {/* Breadcrumb Header */}
      <div style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
          <ArrowLeft size={16} /> <span className="label-caps">Go Back</span>
        </button>
        <span className="font-data-mono text-data-mono bg-tertiary-fixed text-on-tertiary-fixed px-2 py-1 border border-primary" style={{ fontSize: '12px' }}>
          SKU: {selectedVariant?.sku || 'N/A'}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem' }} className="product-details-grid">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '3rem' }}>
            
            {/* Left Media Column (7 columns) */}
            <div style={{ gridColumn: 'span 7' }} className="media-column">
              <div className="crate-cell" style={{ aspectRatio: '1', backgroundColor: 'var(--bg-tertiary)', overflow: 'hidden' }}>
                {getProductImage(product) ? (
                  <img 
                    src={getProductImage(product)} 
                    alt={product.title} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                    [Image Placeholder]
                  </div>
                )}
              </div>
            </div>

            {/* Right Details Column (5 columns) */}
            <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '2rem' }} className="details-column">
              
              {/* Product Info Block */}
              <div style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1.5rem' }}>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textTransform: 'uppercase', lineHeight: '1.1' }}>
                  {product.title}
                </h1>
                <p style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '16px' }}>
                  {product.description}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
                  <Star size={16} fill="var(--secondary)" color="var(--secondary)" />
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: 'bold' }}>
                    {reviews.length > 0 
                      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
                      : '0.0'} ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>|</span>
                  <span className="label-caps" style={{ color: 'var(--text-secondary)' }}>Brand: {product.brand}</span>
                </div>
              </div>

              {/* Variant Selector */}
              {variants.length > 0 && (
                <div>
                  <span className="label-caps" style={{ display: 'block', marginBottom: '0.75rem', color: 'var(--text-muted)' }}>Select Variant</span>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {variants.map(variant => (
                      <button 
                        key={variant.id} 
                        onClick={() => setSelectedVariant(variant)}
                        className="crate-cell label-caps"
                        style={{ 
                          padding: '0.75rem 1.25rem', 
                          cursor: 'pointer', 
                          borderWidth: selectedVariant?.id === variant.id ? '2px' : '1px',
                          borderColor: selectedVariant?.id === variant.id ? 'var(--primary)' : 'var(--border-soft)',
                          backgroundColor: selectedVariant?.id === variant.id ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                          fontWeight: selectedVariant?.id === variant.id ? '700' : '500'
                        }}
                      >
                        {variant.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Price & Quantity Selector */}
              {selectedOffer ? (
                <div className="crate-cell" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-surface-low)', position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Best Offer Price</span>
                      <div style={{ fontSize: '2.5rem', fontFamily: 'var(--font-display)', fontWeight: '800', color: 'var(--primary)' }}>
                        Rs. {selectedOffer.price}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <span className="label-caps" style={{ fontSize: '10px' }}>Quantity</span>
                      <div style={{ display: 'flex', border: '1px solid var(--primary)', height: '40px' }}>
                        <button 
                          onClick={() => setQuantity(q => Math.max(1, q - 1))}
                          style={{ padding: '0 0.75rem', border: 'none', background: 'var(--bg-secondary)', cursor: 'pointer' }}
                        >-</button>
                        <input 
                          type="number" 
                          value={quantity}
                          onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                          style={{ width: '50px', border: 'none', borderLeft: '1px solid var(--primary)', borderRight: '1px solid var(--primary)', textAlign: 'center', background: 'var(--bg-secondary)', outline: 'none' }}
                        />
                        <button 
                          onClick={() => setQuantity(q => q + 1)}
                          style={{ padding: '0 0.75rem', border: 'none', background: 'var(--bg-secondary)', cursor: 'pointer' }}
                        >+</button>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <button 
                      onClick={handleAddToCart}
                      className="btn-add-product" 
                      style={{ padding: '1rem', backgroundColor: 'var(--secondary)', color: 'var(--bg-secondary)', border: '2px solid var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                    >
                      <ShoppingCart size={18} />
                      <span className="label-caps">Add to Cart</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="crate-cell" style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  This variant is currently out of stock. No vendor offers available.
                </div>
              )}

              {/* Multi-Vendor Comparison (Amazon Model) */}
              {activeOffers.length > 1 && (
                <div className="crate-cell" style={{ padding: '1.5rem' }}>
                  <h3 className="label-caps" style={{ fontSize: '12px', borderBottom: '1px solid var(--primary)', paddingBottom: '0.5rem', marginBottom: '1rem', color: 'var(--secondary)' }}>
                    Compare Seller Offers
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {activeOffers.map(offer => (
                      <div 
                        key={offer.id} 
                        style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center', 
                          borderBottom: '1px dashed var(--border-soft)',
                          paddingBottom: '0.75rem',
                          backgroundColor: selectedOffer?.id === offer.id ? 'var(--bg-surface-low)' : 'transparent',
                          padding: selectedOffer?.id === offer.id ? '0.5rem' : '0'
                        }}
                      >
                        <div>
                          <p style={{ fontFamily: 'var(--font-sans)', fontWeight: 'bold', fontSize: '14px' }}>{offer.vendor_name}</p>
                          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                            Shipping: Rs. {offer.shipping_fee} | Est: {offer.shipping_time_days} days
                          </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>Rs. {offer.price}</span>
                          <button 
                            onClick={() => setSelectedOffer(offer)}
                            className="label-caps" 
                            style={{ 
                              padding: '0.4rem 0.8rem', 
                              border: '1px solid var(--primary)', 
                              cursor: 'pointer', 
                              backgroundColor: selectedOffer?.id === offer.id ? 'var(--primary)' : 'var(--bg-secondary)',
                              color: selectedOffer?.id === offer.id ? 'var(--bg-secondary)' : 'var(--primary)',
                              fontSize: '10px'
                            }}
                          >
                            {selectedOffer?.id === offer.id ? 'Selected' : 'Select'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Shipping manifest note */}
              <div className="crate-cell" style={{ padding: '1rem', display: 'flex', gap: '0.75rem', backgroundColor: 'var(--bg-secondary)' }}>
                <Shield size={24} style={{ color: 'var(--success)' }} />
                <div>
                  <h4 className="label-caps" style={{ fontSize: '11px', color: 'var(--primary)' }}>Bazaar Escrow Protected</h4>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    Funds are held securely and only released to the seller upon verified delivery of your package.
                  </p>
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="crate-cell" style={{ marginTop: '4rem', padding: '2rem', backgroundColor: 'var(--bg-secondary)' }}>
        <h2 className="label-caps" style={{ fontSize: '16px', borderBottom: '2px solid var(--primary)', paddingBottom: '0.75rem', marginBottom: '1.5rem', color: 'var(--secondary)' }}>
          Customer Reviews
        </h2>

        {reviews.length === 0 ? (
          <p style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>
            No reviews have been submitted for this product yet.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {reviews.map(review => (
              <div key={review.id} style={{ borderBottom: '1px dashed var(--border-soft)', paddingBottom: '1rem' }}>
                <div style={{ display: 'flex', justifycontent: 'space-between', alignitems: 'center', marginbottom: '0.5rem' }}>
                  <span className="label-caps" style={{ fontSize: '11px', fontWeight: 'bold' }}>
                    {review.customer_username}
                  </span>
                  <div style={{ display: 'flex', gap: '0.1rem', marginleft: 'auto' }}>
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        size={12} 
                        fill={i < review.rating ? 'var(--secondary)' : 'none'} 
                        color={i < review.rating ? 'var(--secondary)' : 'var(--border-soft)'} 
                      />
                    ))}
                  </div>
                </div>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--text-primary)' }}>
                  {review.comment}
                </p>
                <span className="font-data-mono text-data-mono" style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                  Reviewed on {new Date(review.created_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  )
}

export default ProductDetails
