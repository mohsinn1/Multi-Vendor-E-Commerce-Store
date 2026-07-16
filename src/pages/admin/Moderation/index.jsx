import React, { useState, useEffect } from 'react'
import { API_URL } from '../../../stores/authStore'
import { useAuth } from '../../../stores/authStore'
import { FolderTree, Plus, Check } from 'lucide-react'

function Moderation() {
  const { token } = useAuth()
  const [categories, setCategories] = useState([])
  const [newCatName, setNewCatName] = useState('')
  const [newCatDesc, setNewCatDesc] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_URL}categories/`)
      if (response.ok) {
        const data = await response.json()
        setCategories(data)
      }
    } catch (err) {
      console.error("Failed to load categories", err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateCategory = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch(`${API_URL}categories/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newCatName,
          description: newCatDesc,
          attributes_spec: {}
        })
      })

      if (response.ok) {
        alert("New category taxonomy node added!")
        setNewCatName('')
        setNewCatDesc('')
        fetchCategories()
      } else {
        alert("Failed to create category.")
      }
    } catch (err) {
      console.error("Failed to post category", err)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        RETRIEVING COMPLIANCE REGISTERS...
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      <header style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textTransform: 'uppercase' }}>Catalog Moderation</h1>
        <p className="label-caps" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Establish category spec rules and monitor database listings</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>
        
        {/* Category List (7 cols) */}
        <div style={{ gridColumn: 'span 7' }} className="moderation-category-list">
          <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--primary)', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
              <FolderTree size={18} />
              <h2 className="label-caps" style={{ fontSize: '14px', color: 'var(--secondary)' }}>Category Taxonomy</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {categories.map(cat => (
                <div key={cat.id} style={{ padding: '1rem', border: '1px solid var(--primary)', backgroundColor: 'var(--bg-primary)' }}>
                  <p style={{ fontFamily: 'var(--font-sans)', fontWeight: 'bold' }}>{cat.name}</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{cat.description || 'No description provided.'}</p>
                  <span className="font-data-mono text-data-mono" style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '0.5rem', display: 'block' }}>
                    NODE-REF: #{cat.id}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Add Category Form (5 cols) */}
        <div style={{ gridColumn: 'span 5' }} className="moderation-category-form">
          <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)' }}>
            <h2 className="label-caps" style={{ fontSize: '14px', borderBottom: '1px solid var(--primary)', paddingBottom: '0.75rem', marginBottom: '1.5rem', color: 'var(--secondary)' }}>
              Add Taxonomy Node
            </h2>

            <form onSubmit={handleCreateCategory} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label className="label-caps">Category Name</label>
                <input 
                  type="text" 
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  required
                  style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none' }}
                  placeholder="e.g. Leathergoods"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label className="label-caps">Description</label>
                <textarea 
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  required
                  rows={4}
                  style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none', resize: 'vertical' }}
                  placeholder="Describe items in this node..."
                />
              </div>

              <button type="submit" className="btn-add-product" style={{ padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <Plus size={16} />
                <span className="label-caps">Establish Node</span>
              </button>
            </form>
          </div>
        </div>

      </div>

    </div>
  )
}

export default Moderation
