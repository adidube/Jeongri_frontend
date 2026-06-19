import React, { useState, useEffect } from 'react';
import { BookMarked, Search, Plus, Calendar, Trash2, HelpCircle, AlertCircle, FileText, X, Copy, Check } from 'lucide-react';
import MathText from './MathText';
import { PRELOADED_FORMULAS } from '../utils/preloadedFormulas';
import { API_BASE } from '../utils/apiConfig';

const categories = [
  'All',
  'Fluid Mechanics',
  'Heat Transfer',
  'Mass Transfer',
  'Thermodynamics',
  'Chemical Reaction Engineering (CRE)',
  'Mechanical Operations',
  'Process Control',
  'Mathematics',
  'User Defined'
];

export default function FormulaDiary({ formulas, setFormulas, addNotification }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [originFilter, setOriginFilter] = useState('all'); // 'all', 'preloaded', 'custom'
  const [sortBy, setSortBy] = useState('title'); // 'title', 'discipline'
  const [copiedFormulaId, setCopiedFormulaId] = useState(null);
  
  // Custom formula form state
  const [isAdding, setIsAdding] = useState(false);
  const [newFormula, setNewFormula] = useState({
    title: '',
    formula: '',
    discipline: 'Fluid Mechanics',
    description: '',
    variables: ''
  });

  // Seed preloaded formulas on mount if none exist
  const seedFormulas = async () => {
    try {
      // First get all formulas
      const res = await fetch(`${API_BASE}/api/formulas`);
      if (res.ok) {
        let list = await res.json();
        
        // If DB is empty, run seed call
        if (list.length === 0) {
          console.log("Seeding preloaded formulas...");
          const seedRes = await fetch(`${API_BASE}/api/formulas/seed`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(PRELOADED_FORMULAS)
          });
          if (seedRes.ok) {
            const refreshRes = await fetch(`${API_BASE}/api/formulas`);
            list = await refreshRes.json();
          }
        }
        setFormulas(list);
      }
    } catch (err) {
      console.error('Error seeding formulas:', err);
    }
  };

  useEffect(() => {
    seedFormulas();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewFormula(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveFormula = async (e) => {
    e.preventDefault();
    if (!newFormula.title || !newFormula.formula) {
      addNotification({
        type: 'error',
        message: '⚠ Validation Error',
        detail: 'Title and Formula content are required.'
      });
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/formulas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newFormula, isPreloaded: false })
      });
      const data = await res.json();
      
      if (res.ok) {
        setFormulas(prev => [data, ...prev]);
        setIsAdding(false);
        setNewFormula({
          title: '',
          formula: '',
          discipline: 'Fluid Mechanics',
          description: '',
          variables: ''
        });
        addNotification({
          type: 'success',
          message: '✓ Formula added to diary.',
          detail: `Saved "${newFormula.title}" successfully.`
        });
      } else {
        addNotification({
          type: 'error',
          message: '⚠ Duplicate Formula',
          detail: data.error || 'Failed to save formula.'
        });
      }
    } catch (err) {
      console.error('Error saving formula:', err);
    }
  };

  const handleDeleteFormula = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Delete this formula from your diary?")) return;

    try {
      const res = await fetch(`${API_BASE}/api/formulas/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setFormulas(prev => prev.filter(f => f._id !== id && f.id !== id));
        addNotification({
          type: 'success',
          message: '✓ Formula deleted.',
          detail: 'Formula removed from diary.'
        });
      }
    } catch (err) {
      console.error('Error deleting formula:', err);
    }
  };

  const handleCopyFormula = (fText, fId) => {
    navigator.clipboard.writeText(fText);
    setCopiedFormulaId(fId);
    setTimeout(() => setCopiedFormulaId(null), 1500);
    addNotification({
      type: 'success',
      message: '✓ Formula Copied',
      detail: 'LaTeX/text copied to clipboard.'
    });
  };

  const getDisciplineClass = (discipline) => {
    switch (discipline) {
      case 'Fluid Mechanics': return 'badge-fluid';
      case 'Heat Transfer': return 'badge-heat';
      case 'Mass Transfer': return 'badge-mass';
      case 'Thermodynamics': return 'badge-thermo';
      case 'Chemical Reaction Engineering (CRE)': return 'badge-cre';
      case 'Mechanical Operations': return 'badge-mechanical';
      case 'Process Control': return 'badge-control';
      case 'Mathematics': return 'badge-math';
      default: return 'badge-default';
    }
  };

  // Filter and sort formulas list
  const filteredFormulas = formulas
    .filter(f => {
      const matchesSearch = 
        f.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        f.formula.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (f.description && f.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (f.variables && f.variables.toLowerCase().includes(searchTerm.toLowerCase()));
        
      const matchesCategory = 
        selectedCategory === 'All' ||
        (selectedCategory === 'User Defined' && !f.isPreloaded) ||
        (f.discipline === selectedCategory);

      const matchesOrigin = 
        originFilter === 'all' ||
        (originFilter === 'preloaded' && f.isPreloaded) ||
        (originFilter === 'custom' && !f.isPreloaded);

      return matchesSearch && matchesCategory && matchesOrigin;
    })
    .sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      } else if (sortBy === 'discipline') {
        const discCompare = a.discipline.localeCompare(b.discipline);
        if (discCompare !== 0) return discCompare;
        return a.title.localeCompare(b.title); // fallback to title sorting
      }
      return 0;
    });

  return (
    <div className="formulas-wrapper animate-slide-in">
      {/* Header Block */}
      <div className="formulas-header-area">
        <div>
          <h2 className="formulas-title">Formula Diary</h2>
          <p className="formulas-subtitle">Chemical Engineering core formula library and personal notes.</p>
        </div>
        <button className="k-btn k-btn-primary" onClick={() => setIsAdding(!isAdding)}>
          <Plus size={16} />
          <span>{isAdding ? 'View Library' : 'New Formula'}</span>
        </button>
      </div>

      {isAdding ? (
        /* Add Custom Formula form card */
        <form onSubmit={handleSaveFormula} className="k-card form-add-formula animate-slide-in">
          <h3 className="form-legend-title">Add Custom Formula</h3>
          <p className="form-legend-desc">Register a core equation. You can reference it in solutions using its title.</p>
          
          <div className="form-row">
            <div className="k-form-group flex-1">
              <label className="k-form-label">Formula Title *</label>
              <input
                type="text"
                name="title"
                placeholder="e.g. Arrhenius Equation"
                value={newFormula.title}
                onChange={handleInputChange}
                className="k-input"
                required
              />
            </div>
            
            <div className="k-form-group flex-1">
              <label className="k-form-label">Discipline Category *</label>
              <select
                name="discipline"
                value={newFormula.discipline}
                onChange={handleInputChange}
                className="k-select"
              >
                {categories.filter(c => c !== 'All' && c !== 'User Defined').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="k-form-group">
            <label className="k-form-label">Formula Equation * <span className="label-helper">(LaTeX or plain text, e.g. k = A * e^(-Ea/RT))</span></label>
            <input
              type="text"
              name="formula"
              placeholder="e.g. k = A e^{-E_a / R T}"
              value={newFormula.formula}
              onChange={handleInputChange}
              className="k-input"
              required
            />
            {newFormula.formula && (
              <div className="formula-preview-drawer">
                <span className="preview-lbl">Live Math Preview:</span>
                <div className="math-preview-render">
                  <MathText text={`$$${newFormula.formula}$$`} />
                </div>
              </div>
            )}
          </div>

          <div className="k-form-group">
            <label className="k-form-label">Variable Definitions <span className="label-helper">(comma separated or newlines)</span></label>
            <textarea
              name="variables"
              rows={2}
              placeholder="e.g. k = rate constant, A = frequency factor, Ea = activation energy..."
              value={newFormula.variables}
              onChange={handleInputChange}
              className="k-textarea"
            />
          </div>

          <div className="k-form-group">
            <label className="k-form-label">Description</label>
            <textarea
              name="description"
              rows={2}
              placeholder="Provide context or guidelines on applying this formula."
              value={newFormula.description}
              onChange={handleInputChange}
              className="k-textarea"
            />
          </div>

          <div className="form-actions-row">
            <button type="button" className="k-btn k-btn-secondary" onClick={() => setIsAdding(false)} style={{ marginRight: '10px' }}>
              Cancel
            </button>
            <button type="submit" className="k-btn k-btn-primary">
              Save Formula
            </button>
          </div>
        </form>
      ) : (
        /* Library list deck */
        <div className="formulas-split-layout">
          {/* Vertical Category Sidebar */}
          <aside className="formulas-category-sidebar">
            <div className="k-card category-sidebar-card">
              <h4 className="sidebar-category-header">Disciplines</h4>
              <div className="category-menu-list">
                {categories.map(c => {
                  const count = formulas.filter(f => {
                    if (c === 'All') return true;
                    if (c === 'User Defined') return !f.isPreloaded;
                    return f.discipline === c;
                  }).length;
                  const isActive = selectedCategory === c;
                  
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedCategory(c)}
                      className={`category-menu-item ${isActive ? 'active' : ''}`}
                    >
                      <span className="category-item-name">
                        {c === 'All' ? 'All Formulas' : c === 'User Defined' ? 'My Custom' : c}
                      </span>
                      <span className={`category-item-count ${isActive ? 'active' : ''}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Main Formulas Display */}
          <div className="formulas-main-view">
            <div className="formulas-filter-row">
              <div className="search-input-wrapper flex-1">
                <Search size={18} className="search-icon" />
                <input
                  type="text"
                  placeholder="Search formulas, descriptions, or variables..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                {searchTerm && (
                  <button 
                    type="button" 
                    className="clear-search-btn"
                    onClick={() => setSearchTerm('')}
                    title="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="formulas-controls-row">
              {/* Origin filter pills */}
              <div className="origin-filters">
                <button
                  type="button"
                  onClick={() => setOriginFilter('all')}
                  className={`filter-pill ${originFilter === 'all' ? 'active' : ''}`}
                >
                  All Sources
                </button>
                <button
                  type="button"
                  onClick={() => setOriginFilter('preloaded')}
                  className={`filter-pill ${originFilter === 'preloaded' ? 'active' : ''}`}
                >
                  Preloaded
                </button>
                <button
                  type="button"
                  onClick={() => setOriginFilter('custom')}
                  className={`filter-pill ${originFilter === 'custom' ? 'active' : ''}`}
                >
                  My Custom
                </button>
              </div>

              {/* Sort selector */}
              <div className="sort-control">
                <span className="control-label">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="sort-select"
                >
                  <option value="title">Alphabetical (A-Z)</option>
                  <option value="discipline">Discipline Group</option>
                </select>
              </div>
            </div>

            {/* Results count display */}
            <div className="results-count-banner">
              <span>Showing {filteredFormulas.length} {filteredFormulas.length === 1 ? 'formula' : 'formulas'}</span>
              {(searchTerm || selectedCategory !== 'All' || originFilter !== 'all') && (
                <button 
                  type="button" 
                  className="reset-filters-btn"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('All');
                    setOriginFilter('all');
                    setSortBy('title');
                  }}
                >
                  Reset all filters
                </button>
              )}
            </div>

            {/* Formula list cards */}
            {filteredFormulas.length === 0 ? (
              <div className="empty-state-card">
                <BookMarked size={40} className="empty-icon" />
                <h3>No Matching Formulas</h3>
                <p>Try searching other keywords or add a custom formula to the diary.</p>
              </div>
            ) : (
              <div className="formulas-grid">
                {filteredFormulas.map(f => {
                  const fId = f._id || f.id;
                  return (
                    <div key={fId} className="k-card formula-card animate-slide-in">
                      <div className="formula-card-header">
                        <div>
                          <span className={`formula-discipline-badge ${getDisciplineClass(f.discipline)}`}>
                            {f.discipline}
                          </span>
                          <h4 className="formula-card-title">{f.title}</h4>
                        </div>
                        <div className="formula-header-actions">
                          <button
                            type="button"
                            className="copy-formula-btn"
                            onClick={() => handleCopyFormula(f.formula, fId)}
                            title="Copy LaTeX Formula"
                          >
                            {copiedFormulaId === fId ? (
                              <Check size={14} className="copied-icon" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>
                          {f.isPreloaded ? (
                            <span className="preloaded-tag">Preloaded</span>
                          ) : (
                            <button 
                              className="delete-formula-btn"
                              onClick={(e) => handleDeleteFormula(fId, e)}
                              title="Remove Formula"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="formula-equation-box">
                        <MathText text={`$$${f.formula}$$`} />
                      </div>

                      {f.variables && (
                        <div className="formula-variables-section">
                          <span className="section-lbl">Variables:</span>
                          <p className="variables-txt">{f.variables}</p>
                        </div>
                      )}

                      {f.description && (
                        <div className="formula-desc-section">
                          <span className="section-lbl">Application:</span>
                          <p className="desc-txt">{f.description}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .formulas-wrapper {
          width: 100%;
        }

        .formulas-header-area {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .formulas-title {
          font-size: 1.8rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .formulas-subtitle {
          font-size: 0.88rem;
          color: var(--text-secondary);
        }

        .form-add-formula {
          padding: 28px;
        }

        .form-legend-title {
          font-size: 1.2rem;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .form-legend-desc {
          font-size: 0.84rem;
          color: var(--text-secondary);
          margin-bottom: 24px;
        }

        .formula-preview-drawer {
          margin-top: 10px;
          padding: 14px;
          background-color: var(--bg-primary);
          border-radius: var(--border-radius-sm);
          border: 1px solid var(--border-color);
        }

        .preview-lbl {
          font-size: 0.76rem;
          font-weight: 500;
          color: var(--text-muted);
          text-transform: uppercase;
          display: block;
          margin-bottom: 6px;
        }

        .math-preview-render {
          display: flex;
          justify-content: center;
          background-color: var(--bg-card);
          padding: 10px;
          border-radius: 4px;
          border: 1px solid var(--border-color);
        }

        /* Split Layout grid */
        .formulas-split-layout {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 30px;
          align-items: start;
          margin-top: 10px;
        }

        .formulas-category-sidebar {
          position: sticky;
          top: 24px;
        }

        .category-sidebar-card {
          padding: 20px;
          border-radius: var(--border-radius-md);
        }

        .sidebar-category-header {
          font-family: var(--font-family-display);
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 16px;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 10px;
        }

        .category-menu-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .category-menu-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: transparent;
          border: none;
          padding: 10px 14px;
          border-radius: var(--border-radius-sm);
          text-align: left;
          cursor: pointer;
          transition: var(--transition-smooth);
          font-size: 0.88rem;
          color: var(--text-secondary);
          width: 100%;
        }

        .category-menu-item:hover {
          background-color: var(--bg-primary);
          color: var(--text-primary);
          padding-left: 18px; /* micro-interaction sliding */
        }

        .category-menu-item.active {
          background-color: var(--color-sage-light);
          color: var(--color-sage);
          font-weight: 600;
          padding-left: 16px;
        }

        .category-item-name {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .category-item-count {
          font-size: 0.74rem;
          background-color: var(--bg-primary);
          color: var(--text-muted);
          padding: 2px 8px;
          border-radius: 12px;
          font-weight: 500;
          transition: var(--transition-smooth);
        }

        .category-menu-item.active .category-item-count {
          background-color: var(--color-sage);
          color: var(--text-on-accent);
        }

        /* Search input styling */
        .formulas-filter-row {
          display: flex;
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-md);
          padding: 12px 20px;
          margin-bottom: 20px;
          box-shadow: var(--shadow-soft);
        }

        .search-input-wrapper {
          display: flex;
          align-items: center;
          gap: 10px;
          position: relative;
          width: 100%;
        }

        .search-input {
          border: none;
          outline: none;
          background: transparent;
          width: 100%;
          font-size: 0.95rem;
          color: var(--text-primary);
        }

        .search-icon {
          color: var(--text-muted);
          flex-shrink: 0;
        }

        .clear-search-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: var(--transition-smooth);
          border-radius: 50%;
        }

        .clear-search-btn:hover {
          background-color: var(--bg-primary);
          color: var(--text-primary);
        }

        /* Filter controls row styling */
        .formulas-controls-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .origin-filters {
          display: flex;
          gap: 8px;
        }

        .filter-pill {
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          padding: 8px 16px;
          border-radius: var(--border-radius-lg);
          font-size: 0.84rem;
          cursor: pointer;
          transition: var(--transition-smooth);
          font-weight: 500;
        }

        .filter-pill:hover {
          background-color: var(--bg-primary);
          color: var(--text-primary);
          border-color: var(--border-focus);
        }

        .filter-pill.active {
          background-color: var(--text-primary);
          color: var(--bg-card);
          border-color: var(--text-primary);
        }

        .sort-control {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .control-label {
          font-size: 0.84rem;
          font-weight: 500;
          color: var(--text-secondary);
        }

        .sort-select {
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-sm);
          padding: 6px 12px;
          font-size: 0.84rem;
          color: var(--text-primary);
          outline: none;
          cursor: pointer;
          transition: var(--transition-smooth);
        }

        .sort-select:focus {
          border-color: var(--color-sage);
        }

        /* Results count banner */
        .results-count-banner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.84rem;
          color: var(--text-secondary);
          margin-bottom: 20px;
          padding: 0 4px;
        }

        .reset-filters-btn {
          background: transparent;
          border: none;
          color: var(--color-sand);
          cursor: pointer;
          font-weight: 600;
          font-size: 0.82rem;
          transition: var(--transition-smooth);
          text-decoration: underline;
        }

        .reset-filters-btn:hover {
          color: var(--text-primary);
        }

        /* Copy formula button */
        .copy-formula-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 6px;
          border-radius: 6px;
          transition: var(--transition-smooth);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .copy-formula-btn:hover {
          background-color: var(--bg-primary);
          color: var(--color-sage);
        }

        .copied-icon {
          color: var(--color-success);
        }

        /* Card tags / badges design */
        .formula-discipline-badge {
          display: inline-block;
          font-size: 0.68rem;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: 4px;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          margin-bottom: 8px;
        }

        .badge-fluid { background-color: #E2F2E4; color: #58875D; }
        .badge-heat { background-color: #FDF2E2; color: #A07840; }
        .badge-mass { background-color: #E4F1FD; color: #4A83B4; }
        .badge-thermo { background-color: #FEEBEB; color: #B35858; }
        .badge-cre { background-color: #F3EDFD; color: #7B4EB3; }
        .badge-mechanical { background-color: #ECEFF1; color: #546E7A; }
        .badge-control { background-color: #FFF9C4; color: #827717; }
        .badge-math { background-color: #E0F7FA; color: #006064; }
        .badge-default { background-color: var(--bg-primary); color: var(--text-secondary); }

        /* Formula Card adjustments */
        .formulas-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 20px;
        }

        .formula-card {
          padding: 24px;
          border-radius: var(--border-radius-md);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          background-color: var(--bg-card);
          box-shadow: var(--shadow-soft);
          border: 1px solid var(--border-color);
          transition: var(--transition-smooth);
          height: 100%;
        }

        .formula-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-hover);
          border-color: var(--border-focus);
        }

        .formula-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 14px;
        }

        .formula-card-title {
          font-size: 1.05rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-top: 4px;
        }

        .preloaded-tag {
          font-size: 0.7rem;
          background-color: var(--bg-primary);
          color: var(--text-secondary);
          border: 1px solid var(--border-color);
          padding: 2px 8px;
          border-radius: 20px;
          white-space: nowrap;
        }

        .delete-formula-btn {
          background-color: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          transition: var(--transition-smooth);
          padding: 6px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .delete-formula-btn:hover {
          background-color: var(--color-danger-light);
          color: var(--color-danger);
        }

        .formula-equation-box {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-sm);
          padding: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 80px;
          margin-bottom: 16px;
          overflow-x: auto;
        }

        .formula-variables-section {
          background-color: #FAF9F6;
          border-radius: var(--border-radius-sm);
          padding: 12px 14px;
          margin-top: 12px;
          border-left: 3px solid var(--border-color);
          font-size: 0.82rem;
        }

        .formula-desc-section {
          margin-top: 12px;
          padding: 0 4px;
          font-size: 0.82rem;
        }

        .section-lbl {
          display: block;
          font-weight: 600;
          color: var(--text-secondary);
          font-size: 0.76rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 4px;
        }

        .variables-txt {
          color: var(--text-primary);
          line-height: 1.4;
        }

        .desc-txt {
          color: var(--text-secondary);
          line-height: 1.4;
        }

        /* Mobile sidebar collapse layout */
        @media (max-width: 992px) {
          .formulas-split-layout {
            grid-template-columns: 1fr;
            gap: 20px;
          }

          .formulas-category-sidebar {
            position: relative;
            top: 0;
          }

          .category-sidebar-card {
            padding: 16px;
          }

          .sidebar-category-header {
            font-size: 0.84rem;
            margin-bottom: 12px;
            padding-bottom: 8px;
          }

          .category-menu-list {
            flex-direction: row;
            overflow-x: auto;
            padding-bottom: 8px;
            gap: 8px;
            scrollbar-width: thin;
          }

          .category-menu-item {
            width: auto;
            white-space: nowrap;
            display: inline-flex;
            padding: 8px 14px;
            border: 1px solid var(--border-color);
          }

          .category-menu-item:hover {
            padding-left: 14px;
          }

          .category-menu-item.active {
            padding-left: 14px;
            border-color: var(--color-sage);
          }

          .category-item-count {
            margin-left: 6px;
          }
        }

        @media (max-width: 768px) {
          .formulas-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
