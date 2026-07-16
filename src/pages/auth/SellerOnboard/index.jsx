import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../stores/authStore'

function SellerOnboard() {
  const [step, setStep] = useState(1)
  const [storeName, setStoreName] = useState('')
  const [description, setDescription] = useState('')
  const [bankName, setBankName] = useState('')
  const [accountName, setAccountName] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [taxId, setTaxId] = useState('')
  const [error, setError] = useState('')
  const { onboardVendor } = useAuth()
  const navigate = useNavigate()

  const handleNext = (e) => {
    e.preventDefault()
    if (step < 4) {
      setStep(step + 1)
    }
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const payload = {
      store_name: storeName,
      description: description,
      bank_name: bankName,
      account_name: accountName,
      account_number: accountNumber,
      tax_id: taxId
    }

    const res = await onboardVendor(payload)
    if (res.success) {
      navigate('/seller')
    } else {
      setError(res.error)
      setStep(1) // Return to first step to fix name/errors
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', flexDirection: 'column', backgroundColor: 'var(--bg-primary)' }}>
      {/* Top Header */}
      <header className="navbar" style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', padding: '0 2rem', borderBottom: '2px solid var(--primary)', background: 'var(--bg-secondary)', height: '80px', alignItems: 'center' }}>
        <span className="brand-logo">THE BAZAAR</span>
        <span className="label-caps" style={{ color: 'var(--text-secondary)' }}>Vendor Registration</span>
      </header>

      {/* Main Content Area */}
      <main style={{ flexGrow: 1, padding: '3rem 2rem', maxWidth: '1000px', margin: '0 auto', width: '100%', display: 'grid', gridTemplateColumns: '1fr', gap: '3rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          
          {/* Progress Indicator */}
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--border-soft)', paddingBottom: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Progress Dashboard</span>
              <h2 className="label-caps" style={{ fontSize: '18px', color: 'var(--primary)' }}>Step {step} of 4</h2>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              {[1, 2, 3, 4].map(s => (
                <div 
                  key={s} 
                  style={{ 
                    width: '12px', 
                    height: '12px', 
                    border: '1px solid var(--primary)', 
                    backgroundColor: step >= s ? 'var(--secondary)' : 'var(--bg-secondary)' 
                  }} 
                />
              ))}
            </div>
          </div>

          {error && (
            <div className="crate-cell" style={{ borderColor: 'var(--error)', backgroundColor: 'var(--bg-surface-low)', color: 'var(--error)', padding: '0.75rem', fontSize: '14px' }}>
              {error}
            </div>
          )}

          {/* Step 1: Business Profile */}
          {step === 1 && (
            <div className="crate-cell" style={{ padding: '2rem' }}>
              <h3 className="label-caps" style={{ fontSize: '16px', marginBottom: '1.5rem', borderBottom: '1px solid var(--primary)', paddingBottom: '0.5rem', color: 'var(--secondary)' }}>Stall Identity</h3>
              <form onSubmit={handleNext} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Public Store Name</label>
                  <input 
                    type="text" 
                    value={storeName} 
                    onChange={(e) => setStoreName(e.target.value)} 
                    required 
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-secondary)', outline: 'none' }}
                    placeholder="e.g. Studio Klay"
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Store Description</label>
                  <textarea 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)} 
                    required 
                    rows={4}
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-secondary)', outline: 'none', resize: 'vertical' }}
                    placeholder="Describe your craft and story..."
                  />
                </div>
                <button type="submit" className="btn-add-product" style={{ padding: '1rem', marginTop: '1rem', cursor: 'pointer' }}>
                  <span className="label-caps">Continue to Branding</span>
                </button>
              </form>
            </div>
          )}

          {/* Step 2: Branding (Logo placeholder) */}
          {step === 2 && (
            <div className="crate-cell" style={{ padding: '2rem' }}>
              <h3 className="label-caps" style={{ fontSize: '16px', marginBottom: '1.5rem', borderBottom: '1px solid var(--primary)', paddingBottom: '0.5rem', color: 'var(--secondary)' }}>Stall Branding</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <span className="label-caps">Logo & Cover Image</span>
                  <div style={{ border: '2px dashed var(--border-soft)', padding: '2rem', textAlign: 'center', backgroundColor: 'var(--bg-secondary)' }}>
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--text-secondary)' }}>
                      Drag and drop store logos or upload image attachments.
                    </p>
                    <p className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                      (Default placeholders will be generated automatically)
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button type="button" onClick={handleBack} className="btn-add-product" style={{ flex: 1, padding: '1rem', cursor: 'pointer', background: 'var(--bg-secondary)', color: 'var(--primary)' }}>
                    <span className="label-caps">Back</span>
                  </button>
                  <button type="button" onClick={() => setStep(3)} className="btn-add-product" style={{ flex: 1, padding: '1rem', cursor: 'pointer' }}>
                    <span className="label-caps">Continue to Payments</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Payments */}
          {step === 3 && (
            <div className="crate-cell" style={{ padding: '2rem' }}>
              <h3 className="label-caps" style={{ fontSize: '16px', marginBottom: '1.5rem', borderBottom: '1px solid var(--primary)', paddingBottom: '0.5rem', color: 'var(--secondary)' }}>Financial Account</h3>
              <form onSubmit={handleNext} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Bank Name</label>
                  <input 
                    type="text" 
                    value={bankName} 
                    onChange={(e) => setBankName(e.target.value)} 
                    required 
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-secondary)', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Account Holder Name</label>
                  <input 
                    type="text" 
                    value={accountName} 
                    onChange={(e) => setAccountName(e.target.value)} 
                    required 
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-secondary)', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Account Number / IBAN</label>
                  <input 
                    type="text" 
                    value={accountNumber} 
                    onChange={(e) => setAccountNumber(e.target.value)} 
                    required 
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-secondary)', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button type="button" onClick={handleBack} className="btn-add-product" style={{ flex: 1, padding: '1rem', cursor: 'pointer', background: 'var(--bg-secondary)' }}>
                    <span className="label-caps">Back</span>
                  </button>
                  <button type="submit" className="btn-add-product" style={{ flex: 1, padding: '1rem', cursor: 'pointer' }}>
                    <span className="label-caps">Continue to Verify</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Step 4: Verification */}
          {step === 4 && (
            <div className="crate-cell" style={{ padding: '2rem' }}>
              <h3 className="label-caps" style={{ fontSize: '16px', marginBottom: '1.5rem', borderBottom: '1px solid var(--primary)', paddingBottom: '0.5rem', color: 'var(--secondary)' }}>Verify & Submit</h3>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Tax Registration ID / EIN</label>
                  <input 
                    type="text" 
                    value={taxId} 
                    onChange={(e) => setTaxId(e.target.value)} 
                    required 
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-secondary)', outline: 'none' }}
                    placeholder="e.g. 12-3456789"
                  />
                </div>
                <div style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)', border: '1px dashed var(--primary)' }}>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--text-secondary)' }}>
                    By clicking submit, you request approval to establish a stall inside the Bazaar city grid. Your details will be reviewed by platform administrators.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button type="button" onClick={handleBack} className="btn-add-product" style={{ flex: 1, padding: '1rem', cursor: 'pointer', background: 'var(--bg-secondary)' }}>
                    <span className="label-caps">Back</span>
                  </button>
                  <button type="submit" className="btn-add-product" style={{ flex: 1, padding: '1rem', cursor: 'pointer', backgroundColor: 'var(--secondary)', color: 'var(--bg-secondary)' }}>
                    <span className="label-caps">Submit Application</span>
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      </main>
    </div>
  )
}

export default SellerOnboard
