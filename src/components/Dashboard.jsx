import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, BookOpen, Plus, Calendar, Tag, ChevronDown, ChevronUp, Download, PlusSquare, AlertCircle } from 'lucide-react';
import MathText from './MathText';
import { generatePdf } from './PdfGenerator';
import { API_BASE } from '../utils/apiConfig';

const disciplines = [
  'All',
  'Fluid Mechanics',
  'Heat Transfer',
  'Mass Transfer',
  'Thermodynamics',
  'Chemical Reaction Engineering (CRE)',
  'Mechanical Operations',
  'Process Control',
  'Mathematics'
];

export default function Dashboard({ questions, setQuestions, activeTab, setActiveTab, onAddFormula, addNotification }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDiscipline, setSelectedDiscipline] = useState('All');
  const [globalLayout, setGlobalLayout] = useState('Option B'); // Option A: Top, Option B: Bottom
  const [expandedCard, setExpandedCard] = useState(null);

  // Fetch questions from backend
  const fetchQuestions = async () => {
    try {
      let url = `${API_BASE}/api/questions`;
      const params = [];
      if (selectedDiscipline !== 'All') {
        params.push(`discipline=${encodeURIComponent(selectedDiscipline)}`);
      }
      if (searchTerm) {
        params.push(`search=${encodeURIComponent(searchTerm)}`);
      }
      if (params.length > 0) {
        url += '?' + params.join('&');
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setQuestions(data);
      }
    } catch (err) {
      console.error('Error fetching questions:', err);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [selectedDiscipline, searchTerm]);

  // Extract equations from solution text for manual adding
  const extractFormulasFromText = (text) => {
    if (!text) return [];
    // Matches $$equation$$ or $equation$ or simple standard formulas like Re = rho*v*d/mu
    const mathBlockRegex = /\$\$(.*?)\$\$/gs;
    const inlineMathRegex = /\$(.*?)\$/g;
    const formulas = [];
    
    let match;
    while ((match = mathBlockRegex.exec(text)) !== null) {
      if (match[1] && !formulas.includes(match[1].trim())) {
        formulas.push(match[1].trim());
      }
    }
    while ((match = inlineMathRegex.exec(text)) !== null) {
      if (match[1] && !formulas.includes(match[1].trim())) {
        formulas.push(match[1].trim());
      }
    }
    
    // Fallback if no LaTeX is used but they wrote text formulas:
    // e.g. "Re = rho * v * d / mu"
    const textFormulaRegex = /\b([a-zA-Z\s_ρμΔθ]+=[a-zA-Z0-9\s°/·³²\+\-\*\(\)\\]+)\b/g;
    while ((match = textFormulaRegex.exec(text)) !== null) {
      if (match[1] && match[1].includes('=') && !formulas.includes(match[1].trim()) && match[1].length > 4 && match[1].length < 60) {
        formulas.push(match[1].trim());
      }
    }
    
    return formulas;
  };

  const handleAddFormulaToDiary = async (formulaText, discipline, topic) => {
    try {
      const payload = {
        title: `${topic || 'Extracted'} Formula`,
        formula: formulaText,
        discipline: discipline || 'General',
        description: `Extracted from questions database.`,
        variables: `Identify and edit variables manually.`
      };

      const res = await fetch(`${API_BASE}/api/formulas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (res.ok) {
        onAddFormula(data); // update state in App.jsx
        addNotification({
          type: 'success',
          message: '✓ Formula extracted successfully.',
          detail: `Added "${formulaText}" to your Formula Diary.`
        });
      } else {
        addNotification({
          type: 'warning',
          message: '⚠ Formula Diary Notification',
          detail: data.error || 'Formula already exists in your diary.'
        });
      }
    } catch (err) {
      console.error('Error adding formula:', err);
    }
  };

  const handleDeleteQuestion = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this question?")) return;
    
    try {
      const res = await fetch(`${API_BASE}/api/questions/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setQuestions(prev => prev.filter(q => q._id !== id && q.id !== id));
        addNotification({
          type: 'success',
          message: '✓ Question deleted successfully.',
          detail: 'Question removed from your notebook.'
        });
      }
    } catch (err) {
      console.error('Error deleting question:', err);
    }
  };

  const toggleExpandCard = (id) => {
    if (expandedCard === id) {
      setExpandedCard(null);
    } else {
      setExpandedCard(id);
    }
  };

  const handleExportPdf = () => {
    if (questions.length === 0) {
      addNotification({
        type: 'warning',
        message: '⚠ Export failed',
        detail: 'There are no questions to export. Add some first.'
      });
      return;
    }
    
    addNotification({
      type: 'info',
      message: 'Generating PDF document...',
      detail: 'Structuring content into Korean minimalist PDF layout.'
    });

    generatePdf(questions, selectedDiscipline, globalLayout);

    setTimeout(() => {
      addNotification({
        type: 'success',
        message: '✓ Export Successful',
        detail: `Downloaded PDF containing ${questions.length} questions.`
      });
    }, 1500);
  };

  return (
    <div className="dashboard-wrapper animate-slide-in">
      {/* Top Banner Area */}
      <div className="dashboard-header-area">
        <div>
          <h2 className="dashboard-title">Questions Notebook</h2>
          <p className="dashboard-subtitle">MERN Study Note for Chemical Engineering & GATE</p>
        </div>
        <div className="dashboard-actions">
          <button className="k-btn k-btn-secondary" onClick={handleExportPdf}>
            <Download size={16} />
            <span>Export PDF Notes</span>
          </button>
          <button className="k-btn k-btn-primary" onClick={() => setActiveTab('add-question')}>
            <Plus size={16} />
            <span>New Question</span>
          </button>
        </div>
      </div>

      {/* Filter and layout customization bar */}
      <div className="filter-bar-container">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search topic, tags, or question text..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="layout-toggle-container">
          <span className="toggle-label">Answer Layout:</span>
          <div className="toggle-buttons">
            <button
              onClick={() => setGlobalLayout('Option A')}
              className={`toggle-btn ${globalLayout === 'Option A' ? 'active' : ''}`}
            >
              Option A (Top)
            </button>
            <button
              onClick={() => setGlobalLayout('Option B')}
              className={`toggle-btn ${globalLayout === 'Option B' ? 'active' : ''}`}
            >
              Option B (Bottom)
            </button>
          </div>
        </div>
      </div>

      {/* Discipline Tabs */}
      <div className="discipline-tabs-container">
        {disciplines.map(disc => (
          <button
            key={disc}
            onClick={() => setSelectedDiscipline(disc)}
            className={`discipline-tab-btn ${selectedDiscipline === disc ? 'active' : ''}`}
          >
            {disc === 'All' ? 'All' : disc}
          </button>
        ))}
      </div>

      {/* Questions deck */}
      {questions.length === 0 ? (
        <div className="empty-state-card">
          <BookOpen size={40} className="empty-icon" />
          <h3>No Questions Registered Yet</h3>
          <p>Add questions and step-by-step solutions to build your study notebook.</p>
          <button className="k-btn k-btn-primary" onClick={() => setActiveTab('add-question')} style={{ marginTop: '16px' }}>
            Register First Question
          </button>
        </div>
      ) : (
        <div className="questions-deck">
          {questions.map((q, idx) => {
            const isExpanded = expandedCard === q._id || expandedCard === q.id;
            const cardId = q._id || q.id;
            const extracted = isExpanded ? extractFormulasFromText(q.solution) : [];
            const dateStr = q.createdAt ? new Date(q.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : new Date().toLocaleDateString('en-US');

            return (
              <div 
                key={cardId} 
                className={`k-card question-deck-card ${isExpanded ? 'card-expanded' : ''}`}
                onClick={() => toggleExpandCard(cardId)}
              >
                {/* Meta details header */}
                <div className="question-card-meta">
                  <div className="meta-left">
                    <span className="discipline-indicator">{q.discipline}</span>
                    <span className="topic-indicator">• {q.topic}</span>
                  </div>
                  <div className="meta-right">
                    <span className={`k-badge k-badge-${q.difficulty.toLowerCase()}`}>
                      {q.difficulty}
                    </span>
                    <span className="date-badge">
                      <Calendar size={12} style={{ marginRight: '4px' }} />
                      {dateStr}
                    </span>
                  </div>
                </div>

                {/* Question content */}
                <div className="question-text-area">
                  <span className="question-prefix">Q{idx + 1}.</span>
                  <div className="question-text-body">
                    <MathText text={q.question} />
                  </div>
                </div>

                {/* Card Tags */}
                {q.tags && q.tags.length > 0 && (
                  <div className="question-tags-wrapper">
                    {q.tags.map(t => (
                      <span key={t} className="q-tag">
                        <Tag size={10} style={{ marginRight: '3px' }} />
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                {/* Image Preview (if uploaded) */}
                {q.imageUrl && !isExpanded && (
                  <div className="image-preview-thumbnail">
                    <span className="attachment-indicator">📸 Image attached</span>
                  </div>
                )}

                {/* Expand toggler button */}
                <div className="card-expand-prompt">
                  <span>{isExpanded ? 'Hide Solution' : 'View Solution'}</span>
                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>

                {/* Detailed Solution Area (Conditional Expansion) */}
                {isExpanded && (
                  <div className="expanded-solution-panel" onClick={(e) => e.stopPropagation()}>
                    <hr className="solution-divider" />
                    
                    {/* Render Image attachment if any */}
                    {q.imageUrl && (
                      <div className="solution-image-container">
                        <p className="image-label">Attached Scan/Capture:</p>
                        <img src={q.imageUrl} alt="Question Capture" className="solution-captured-image" />
                      </div>
                    )}

                    {/* Option A: Final Answer Box at Beginning */}
                    {globalLayout === 'Option A' && (
                      <div className="final-answer-box option-a-box">
                        <div className="answer-box-header">💡 Final Answer</div>
                        <div className="answer-box-content">
                          <MathText text={q.finalAnswer} />
                        </div>
                      </div>
                    )}

                    <div className="detailed-solution-body">
                      <h4 className="solution-section-title">Detailed Solution:</h4>
                      <div className="solution-markdown">
                        <MathText text={q.solution} />
                      </div>
                    </div>

                    {/* Option B: Final Answer Box at End */}
                    {globalLayout === 'Option B' && (
                      <div className="final-answer-box option-b-box">
                        <div className="answer-box-header">━━━━━━━━━━━━━━━</div>
                        <div className="answer-box-subtitle">FINAL ANSWER</div>
                        <div className="answer-box-content">
                          <MathText text={q.finalAnswer} />
                        </div>
                        <div className="answer-box-footer">━━━━━━━━━━━━━━━</div>
                      </div>
                    )}

                    {/* Smart Formula Extraction Panel */}
                    {extracted.length > 0 && (
                      <div className="formula-extraction-dashboard">
                        <div className="extraction-header">
                          <AlertCircle size={14} className="extraction-alert-icon" />
                          <span>Detected Formulas</span>
                        </div>
                        <div className="extracted-formulas-list">
                          {extracted.map((formText, fIdx) => (
                            <div key={`ext-${fIdx}`} className="extracted-formula-item">
                              <code className="raw-formula-code">{formText}</code>
                              <button 
                                className="k-btn k-btn-secondary add-extracted-btn"
                                onClick={() => handleAddFormulaToDiary(formText, q.discipline, q.topic)}
                              >
                                <PlusSquare size={14} />
                                <span>Add to Diary</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Footer Actions */}
                    <div className="solution-footer-actions">
                      <button className="k-btn k-btn-danger" onClick={(e) => handleDeleteQuestion(cardId, e)}>
                        Delete Question
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        .dashboard-wrapper {
          width: 100%;
        }

        .dashboard-header-area {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .dashboard-title {
          font-size: 1.8rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .dashboard-subtitle {
          font-size: 0.88rem;
          color: var(--text-secondary);
        }

        .dashboard-actions {
          display: flex;
          gap: 12px;
        }

        .filter-bar-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-md);
          padding: 12px 20px;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 16px;
          box-shadow: var(--shadow-soft);
        }

        .search-input-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
          min-width: 250px;
        }

        .search-icon {
          color: var(--text-muted);
        }

        .search-input {
          border: none;
          outline: none;
          background: transparent;
          width: 100%;
          font-size: 0.95rem;
          color: var(--text-primary);
        }
        .search-input::placeholder {
          color: var(--text-muted);
        }

        .layout-toggle-container {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .toggle-label {
          font-size: 0.86rem;
          font-weight: 500;
          color: var(--text-secondary);
        }

        .toggle-buttons {
          display: flex;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          padding: 3px;
          border-radius: var(--border-radius-sm);
        }

        .toggle-btn {
          border: none;
          background: transparent;
          padding: 6px 12px;
          font-size: 0.82rem;
          font-weight: 500;
          color: var(--text-secondary);
          cursor: pointer;
          border-radius: 4px;
          transition: var(--transition-smooth);
        }

        .toggle-btn.active {
          background-color: var(--bg-card);
          color: var(--color-sage);
          box-shadow: 0 2px 6px rgba(0,0,0,0.04);
        }

        .discipline-tabs-container {
          display: flex;
          gap: 8px;
          margin-bottom: 30px;
          overflow-x: auto;
          padding-bottom: 8px;
          scrollbar-width: thin;
        }

        .discipline-tab-btn {
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          padding: 8px 16px;
          border-radius: var(--border-radius-sm);
          font-size: 0.86rem;
          cursor: pointer;
          white-space: nowrap;
          transition: var(--transition-smooth);
        }

        .discipline-tab-btn:hover {
          background-color: var(--bg-primary);
          color: var(--text-primary);
        }

        .discipline-tab-btn.active {
          background-color: var(--color-sage);
          color: var(--text-on-accent);
          border-color: var(--color-sage);
        }

        .empty-state-card {
          text-align: center;
          padding: 60px 40px;
          background-color: var(--bg-card);
          border: 1px dotted var(--border-color);
          border-radius: var(--border-radius-md);
          color: var(--text-secondary);
        }

        .empty-icon {
          color: var(--text-muted);
          margin-bottom: 16px;
        }

        .questions-deck {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .question-deck-card {
          cursor: pointer;
        }

        .card-expanded {
          cursor: default;
        }

        .question-card-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          flex-wrap: wrap;
          gap: 8px;
        }

        .meta-left {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .discipline-indicator {
          font-family: var(--font-family-display);
          font-weight: 600;
          font-size: 0.8rem;
          color: var(--color-sage);
          text-transform: uppercase;
        }

        .topic-indicator {
          font-size: 0.84rem;
          color: var(--text-secondary);
        }

        .meta-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .date-badge {
          display: inline-flex;
          align-items: center;
          font-size: 0.78rem;
          color: var(--text-muted);
        }

        .question-text-area {
          display: flex;
          gap: 10px;
          margin-bottom: 16px;
        }

        .question-prefix {
          font-family: var(--font-family-display);
          font-weight: 700;
          font-size: 1.1rem;
          color: var(--color-sage);
          flex-shrink: 0;
        }

        .question-text-body {
          font-size: 1.02rem;
          color: var(--text-primary);
          font-weight: 450;
        }

        .question-tags-wrapper {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
          margin-bottom: 12px;
        }

        .q-tag {
          display: inline-flex;
          align-items: center;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 0.76rem;
          color: var(--text-secondary);
        }

        .image-preview-thumbnail {
          padding: 8px 12px;
          background-color: var(--bg-primary);
          border-radius: var(--border-radius-sm);
          font-size: 0.78rem;
          color: var(--text-secondary);
          margin-bottom: 12px;
          width: fit-content;
          border: 1px dashed var(--border-color);
        }

        .card-expand-prompt {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 0.8rem;
          font-weight: 500;
          color: var(--text-secondary);
          border-top: 1px solid var(--border-color);
          padding-top: 12px;
          transition: var(--transition-smooth);
        }
        .question-deck-card:hover .card-expand-prompt {
          color: var(--color-sage);
        }

        /* Expanded section styling */
        .expanded-solution-panel {
          margin-top: 16px;
          animation: fadeIn 0.25s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .solution-divider {
          border: 0;
          height: 1px;
          background-color: var(--border-color);
          margin: 16px 0;
        }

        .solution-image-container {
          margin-bottom: 20px;
        }

        .image-label {
          font-size: 0.8rem;
          font-weight: 500;
          color: var(--text-secondary);
          margin-bottom: 8px;
        }

        .solution-captured-image {
          max-width: 100%;
          max-height: 250px;
          border-radius: var(--border-radius-sm);
          border: 1px solid var(--border-color);
          object-fit: contain;
        }

        .final-answer-box {
          border-radius: var(--border-radius-sm);
          padding: 16px 20px;
          margin-bottom: 20px;
          text-align: center;
        }

        .option-a-box {
          background-color: var(--color-sage-light);
          border: 1px solid rgba(143, 168, 155, 0.4);
          text-align: left;
        }

        .option-a-box .answer-box-header {
          font-family: var(--font-family-display);
          font-size: 0.84rem;
          font-weight: 600;
          color: var(--color-sage);
          margin-bottom: 6px;
          text-transform: uppercase;
        }

        .option-b-box {
          background-color: #FAF6F0;
          border: 1px solid #EADDC9;
        }

        .option-b-box .answer-box-header, .option-b-box .answer-box-footer {
          color: var(--color-sand);
          letter-spacing: 2px;
          font-size: 0.8rem;
        }

        .option-b-box .answer-box-subtitle {
          font-family: var(--font-family-display);
          font-weight: 600;
          font-size: 0.82rem;
          color: var(--color-sand);
          letter-spacing: 0.1em;
          margin: 4px 0;
        }

        .answer-box-content {
          font-size: 1.15rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .detailed-solution-body {
          margin-bottom: 24px;
        }

        .solution-section-title {
          font-family: var(--font-family-display);
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--text-secondary);
          margin-bottom: 12px;
        }

        .solution-markdown {
          font-size: 0.96rem;
          line-height: 1.7;
          color: #4A4A4A;
          background-color: #FAF9F6;
          padding: 16px;
          border-radius: var(--border-radius-sm);
          border: 1px solid #F0EDE6;
        }

        .formula-extraction-dashboard {
          background-color: #F8F9FA;
          border: 1px dashed #D3D8DB;
          border-radius: var(--border-radius-sm);
          padding: 14px 18px;
          margin-bottom: 20px;
        }

        .extraction-header {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.84rem;
          font-weight: 600;
          color: #5C677D;
          margin-bottom: 12px;
        }

        .extraction-alert-icon {
          color: var(--color-dust);
        }

        .extracted-formulas-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .extracted-formula-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background-color: var(--bg-card);
          padding: 8px 12px;
          border-radius: 4px;
          border: 1px solid #EBECEE;
          gap: 12px;
          flex-wrap: wrap;
        }

        .raw-formula-code {
          font-family: monospace;
          background: #F1F3F5;
          padding: 2px 6px;
          border-radius: 3px;
          font-size: 0.88rem;
          color: #343A40;
          word-break: break-all;
        }

        .add-extracted-btn {
          font-size: 0.78rem;
          padding: 4px 10px;
          border-radius: 4px;
        }

        .solution-footer-actions {
          display: flex;
          justify-content: flex-end;
          border-top: 1px solid var(--border-color);
          padding-top: 16px;
        }
      `}</style>
    </div>
  );
}
