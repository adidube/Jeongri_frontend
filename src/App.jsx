import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import QuestionForm from './components/QuestionForm';
import FormulaDiary from './components/FormulaDiary';
import DiagnosticPanel from './components/DiagnosticPanel';
import { AlertCircle, CheckCircle, Info, Sparkles, X } from 'lucide-react';
import { API_BASE } from './utils/apiConfig';

const DEFAULT_QUESTIONS = [
  {
    discipline: 'Fluid Mechanics',
    topic: 'Reynolds Number in pipe flow',
    difficulty: 'Medium',
    tags: ['Fluid Flow', 'Reynolds', 'Turbulent'],
    question: 'Calculate the Reynolds number (Re) for water flowing through a pipe of diameter = 0.05 m at velocity = 2 m/s. The density = 1000 kg/m³ and dynamic viscosity μ = 0.001 Pa·s.',
    solution: 'We use the standard Reynolds number equation:\n$$Re = \\frac{\\rho v d}{\\mu}$$\n\nGiven parameters:\n- Density $\\rho = 1000\\text{ kg/m}^3$\n- Velocity $v = 2\\text{ m/s}$\n- Diameter $d = 0.05\\text{ m}$\n- Viscosity $\\mu = 0.001\\text{ Pa}\\cdot\\text{s}$\n\nSubstitute the values into the equation:\n$$Re = \\frac{1000 \\cdot 2 \\cdot 0.05}{0.001} = 100000$$\n\nSince $Re = 100,000 > 4,000$, the fluid flow inside the pipeline is highly turbulent.',
    finalAnswer: 'Re = 100,000',
    answerFormat: 'Option B'
  },
  {
    discipline: 'Heat Transfer',
    topic: 'Convective heat loss from a steam pipe',
    difficulty: 'Medium',
    tags: ['Convection', 'Newtonian Cooling', 'Losses'],
    question: 'A steam pipe of outer diameter = 0.1 m has a surface temperature of 150°C. It is exposed to ambient air at 25°C. If the heat transfer coefficient h = 15 W/m²·K, determine the rate of heat loss per meter length of pipe.',
    solution: 'Apply Newton\'s Law of Cooling for convection:\n$$q = h A (T_s - T_\\infty)$$\n\nFor 1 meter length of cylindrical pipe, the outer heat transfer surface area is:\n$$A = \\pi D L = \\pi \\cdot 0.1 \\cdot 1 \\approx 0.3142\\text{ m}^2$$\n\nGiven values:\n- $h = 15\\text{ W/m}^2\\cdot\\text{K}$\n- Surface Temp $T_s = 150^\\circ\\text{C}$\n- Air Temp $T_\\infty = 25^\\circ\\text{C}$\n\nSubstitute into Newton\'s equation:\n$$q = 15 \\cdot 0.3142 \\cdot (150 - 25) = 15 \\cdot 0.3142 \\cdot 125 = 589.13\\text{ W}$$\n\nThe convective heat loss is 589.13 Watts per meter.',
    finalAnswer: 'q = 589.1 W/m',
    answerFormat: 'Option B'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [formulas, setFormulas] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Toast notifications manager
  const addNotification = ({ type, message, detail }) => {
    const id = Math.random().toString(36).substring(2, 9);
    setNotifications(prev => [...prev, { id, type, message, detail }]);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Seed default questions if database is empty on mount
  const checkAndSeedQuestions = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/questions`);
      if (res.ok) {
        const list = await res.json();
        if (list.length === 0) {
          console.log("Seeding default engineering questions...");
          const seedRes = await fetch(`${API_BASE}/api/questions/seed`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(DEFAULT_QUESTIONS)
          });
          
          if (seedRes.ok) {
            const refRes = await fetch(`${API_BASE}/api/questions`);
            if (refRes.ok) {
              const seededList = await refRes.json();
              setQuestions(seededList);
            }
          }
        } else {
          setQuestions(list);
        }
      }
    } catch (err) {
      console.error('Error seeding questions:', err);
    }
  };

  useEffect(() => {
    checkAndSeedQuestions();
  }, []);

  const handleQuestionSaved = (newQuestion) => {
    setQuestions(prev => [newQuestion, ...prev]);
  };

  const handleAddFormula = (newFormula) => {
    setFormulas(prev => [newFormula, ...prev]);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            questions={questions} 
            setQuestions={setQuestions}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onAddFormula={handleAddFormula}
            addNotification={addNotification}
          />
        );
      case 'add-question':
        return (
          <QuestionForm 
            onQuestionSaved={handleQuestionSaved}
            addNotification={addNotification}
            setActiveTab={setActiveTab}
          />
        );
      case 'formulas':
        return (
          <FormulaDiary 
            formulas={formulas}
            setFormulas={setFormulas}
            addNotification={addNotification}
          />
        );
      case 'diagnostics':
        return (
          <DiagnosticPanel 
            addNotification={addNotification}
          />
        );
      default:
        return (
          <div className="k-card">
            <h3>Under Construction</h3>
            <p>Tab content will load here.</p>
          </div>
        );
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main Content viewport */}
      <main className="main-content">
        {renderContent()}
      </main>

      {/* Pop-up notifications overlay */}
      <div className="notifications-overlay-pane">
        {notifications.map(n => {
          let Icon = Info;
          if (n.type === 'success') Icon = CheckCircle;
          if (n.type === 'warning' || n.type === 'error') Icon = AlertCircle;
          
          return (
            <div key={n.id} className={`toast-card toast-${n.type} animate-slide-in`}>
              <Icon size={18} className="toast-icon" />
              <div className="toast-content">
                <span className="toast-message">{n.message}</span>
                {n.detail && <p className="toast-detail">{n.detail}</p>}
              </div>
              <button className="toast-close-btn" onClick={() => removeNotification(n.id)}>
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>

      <style>{`
        .notifications-overlay-pane {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 200;
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-width: 380px;
          width: calc(100vw - 48px);
        }

        .toast-card {
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          border-left: 4px solid var(--color-dust);
          border-radius: var(--border-radius-sm);
          padding: 12px 16px;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
          display: flex;
          gap: 12px;
          align-items: flex-start;
          position: relative;
        }

        .toast-success {
          border-left-color: var(--color-success);
        }
        .toast-warning {
          border-left-color: var(--color-warning);
        }
        .toast-error {
          border-left-color: var(--color-danger);
        }

        .toast-icon {
          flex-shrink: 0;
          margin-top: 2px;
        }
        .toast-success .toast-icon { color: var(--color-success); }
        .toast-warning .toast-icon { color: var(--color-warning); }
        .toast-error .toast-icon { color: var(--color-danger); }

        .toast-content {
          flex: 1;
        }

        .toast-message {
          font-family: var(--font-family-display);
          font-weight: 600;
          font-size: 0.88rem;
          color: var(--text-primary);
          display: block;
        }

        .toast-detail {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-top: 2px;
          line-height: 1.4;
        }

        .toast-close-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 2px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: var(--transition-smooth);
        }
        .toast-close-btn:hover {
          color: var(--text-primary);
        }
      `}</style>
    </div>
  );
}
