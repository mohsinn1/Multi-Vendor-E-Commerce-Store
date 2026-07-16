import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../../stores/cartStore'
import { useAuth } from '../../../stores/authStore'
import { Trash2, ArrowRight, ShoppingBag } from 'lucide-react'

function Cart() {
  const { cartItems, removeFromCart, updateQuantity, getGroupedItems, cartCount } = useCart()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const groups = getGroupedItems()

  // Calculate global totals
  const itemsSubtotal = cartItems.reduce((acc, item) => acc + (parseFloat(item.offer.price) * item.quantity), 0)
  const totalShipping = groups.reduce((acc, group) => acc + group.shippingFee, 0)
  const estimatedTax = itemsSubtotal * 0.08
  const grandTotal = itemsSubtotal + totalShipping + estimatedTax

  if (cartItems.length === 0) {
    return (
      <div className="crate-cell" style={{ maxWidth: '600px', margin: '4rem auto', padding: '3rem', textAlign: 'center' }}>
        <ShoppingBag size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '1rem', textTransform: 'uppercase' }}>Cart Manifest Empty</h2>
        <p style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>Your shopping crate contains no merchandise.</p>
        <Link to="/" className="btn-add-product" style={{ marginTop: '1.5rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <span className="label-caps">Return to Market</span>
        </Link>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem', paddingBottom: '5rem' }}>
      
      {/* Cart Header */}
      <header style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', marginBottom: '3rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textTransform: 'uppercase' }}>Cart Manifest</h1>
        <p className="font-data-mono text-data-mono" style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          DOC-ID: TRN-884-2X | ITEMS: {cartCount}
        </p>
      </header>

      {/* Grid Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem' }} className="cart-grid-container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>
          
          {/* Left Column: Vendor Grouped Items (8 columns) */}
          <div style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: '2rem' }} className="cart-items-column">
            {groups.map(group => (
              <section 
                key={group.vendorId} 
                className="vendor-lane crate-cell" 
                style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', backgroundColor: 'var(--bg-secondary)' }}
              >
                
                {/* Vendor Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--primary)', paddingBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="label-caps" style={{ fontSize: '10px', backgroundColor: 'var(--primary)', color: 'var(--bg-secondary)', padding: '0.2rem 0.5rem' }}>
                      Seller
                    </span>
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', textTransform: 'uppercase' }}>
                      {group.vendorName}
                    </h2>
                  </div>
                  <span className="font-data-mono text-data-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Est. Shipping: Rs. {group.shippingFee.toFixed(2)}
                  </span>
                </div>

                {/* Items List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {group.items.map(item => (
                    <div 
                      key={item.offer.id} 
                      className="crate-cell" 
                      style={{ padding: '1rem', display: 'flex', gap: '1rem', position: 'relative', backgroundColor: 'var(--bg-primary)' }}
                    >
                      {/* Image placeholder */}
                      <div className="crate-cell" style={{ width: '80px', height: '80px', flexShrink: 0, backgroundColor: 'var(--bg-tertiary)' }}>
                        {item.offer.image ? (
                          <img src={item.offer.image} alt={item.offer.variant_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: 'var(--text-muted)' }}>
                            [Item]
                          </div>
                        )}
                      </div>

                      {/* Item Details */}
                      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', color: 'var(--primary)' }}>
                            {item.offer.product_title}
                          </h3>
                          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--text-secondary)' }}>
                            Variant: {item.offer.variant_name}
                          </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                          
                          {/* Quantity control */}
                          <div style={{ display: 'flex', border: '1px solid var(--primary)', height: '28px' }}>
                            <button 
                              onClick={() => updateQuantity(item.offer.id, item.quantity - 1)}
                              style={{ padding: '0 0.5rem', border: 'none', background: 'var(--bg-secondary)', cursor: 'pointer' }}
                            >-</button>
                            <span style={{ padding: '0 0.75rem', display: 'flex', alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                              {item.quantity}
                            </span>
                            <button 
                              onClick={() => updateQuantity(item.offer.id, item.quantity + 1)}
                              style={{ padding: '0 0.5rem', border: 'none', background: 'var(--bg-secondary)', cursor: 'pointer' }}
                            >+</button>
                          </div>

                          <button 
                            onClick={() => removeFromCart(item.offer.id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                          >
                            <Trash2 size={14} /> <span className="label-caps" style={{ fontSize: '10px' }}>Remove</span>
                          </button>
                        </div>
                      </div>

                      {/* Right Tag Price */}
                      <div style={{ position: 'absolute', bottom: '10px', right: '10px', fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>
                        Rs. {(parseFloat(item.offer.price) * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Subtotal invoice block */}
                <div style={{ marginTop: '1rem', borderTop: '1px dashed var(--border-soft)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Vendor Items subtotal:</span>
                  <span style={{ fontWeight: 'bold' }}>Rs. {group.subtotal.toFixed(2)}</span>
                </div>
              </section>
            ))}
          </div>

          {/* Right Column: Checkout Summary (4 columns) */}
          <aside style={{ gridColumn: 'span 4' }} className="cart-summary-column">
            <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)', borderWidth: '2px', borderStyle: 'solid', borderColor: 'var(--primary)', position: 'sticky', top: '100px' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '2px solid var(--primary)', paddingBottom: '0.5rem', textTransform: 'uppercase' }}>
                Manifest Summary
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontFamily: 'var(--font-mono)', fontSize: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--border-soft)', paddingBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Stalls subtotal:</span>
                  <span>Rs. {itemsSubtotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--border-soft)', paddingBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Split Shipping:</span>
                  <span>Rs. {totalShipping.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--border-soft)', paddingBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Sales Tax (8%):</span>
                  <span>Rs. {estimatedTax.toFixed(2)}</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '1rem', paddingTop: '1rem', borderTop: '2px solid var(--primary)' }}>
                  <span className="label-caps" style={{ fontWeight: 'bold', fontSize: '12px' }}>Total Amount</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: '800', color: 'var(--primary)', lineHeight: '1' }}>
                    Rs. {grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              {isAuthenticated ? (
                <button 
                  onClick={() => navigate('/checkout')}
                  className="btn-add-product" 
                  style={{ width: '100%', marginTop: '2rem', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <span className="label-caps">Proceed to Checkout</span>
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button 
                  onClick={() => navigate('/login')}
                  className="btn-add-product" 
                  style={{ width: '100%', marginTop: '2rem', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <span className="label-caps">Login to Checkout</span>
                  <ArrowRight size={16} />
                </button>
              )}

              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '1rem' }}>
                All transaction payouts are processed securely via Bazaar Escrow contracts.
              </p>
            </div>
          </aside>

        </div>
      </div>
    </div>
  )
}

export default Cart
