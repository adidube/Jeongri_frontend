import React from 'react';
import { BookOpen, PlusCircle, BookMarked, Terminal, Sparkles, Menu, X } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, sidebarOpen, setSidebarOpen }) {
  const menuItems = [
    { id: 'dashboard', name: 'Questions Notebook', icon: BookOpen },
    { id: 'add-question', name: 'Add Question', icon: PlusCircle },
    { id: 'formulas', name: 'Formula Diary', icon: BookMarked },
    { id: 'diagnostics', name: 'System Diagnostics', icon: Terminal },
  ];

  return (
    <>
      {/* Mobile Header */}
      <header className="mobile-header">
        <button className="menu-toggle-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <span className="mobile-title">Jeongri</span>
        <div className="mobile-header-spacing"></div>
      </header>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>
      )}

      {/* Sidebar Panel */}
      <aside className={`sidebar-container ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo-area">
          <div className="logo-badge">Jeongri</div>
          <div>
            <h1 className="sidebar-app-name">Jeongri</h1>
            <p className="sidebar-app-sub">GATE Study Assistant</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} className="sidebar-icon" />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer-card">
          <div className="assistant-status">
            <Sparkles size={14} className="sparkle-icon" />
            <span>Assistant Active</span>
          </div>
          <p className="assistant-description">
            Analyzing units & dimensions automatically in the background.
          </p>
        </div>
      </aside>

      <style>{`
        .mobile-header {
          display: none;
          height: 60px;
          background-color: var(--bg-card);
          border-bottom: 1px solid var(--border-color);
          padding: 0 16px;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        
        .menu-toggle-btn {
          background: transparent;
          border: none;
          color: var(--text-primary);
          cursor: pointer;
          padding: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .mobile-title {
          font-family: var(--font-family-display);
          font-weight: 600;
          font-size: 1.15rem;
          color: var(--text-primary);
          letter-spacing: 0.05em;
        }

        .mobile-header-spacing {
          width: 32px;
        }

        .sidebar-container {
          width: var(--sidebar-width);
          background-color: var(--bg-card);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          padding: 30px 20px;
          height: 100vh;
          position: sticky;
          top: 0;
          transition: var(--transition-smooth);
          z-index: 95;
        }

        .sidebar-logo-area {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 40px;
          padding-left: 6px;
        }

        .logo-badge {
          background-color: var(--color-sage-light);
          color: var(--color-sage);
          font-family: var(--font-family-display);
          font-weight: 600;
          font-size: 0.95rem;
          padding: 8px 10px;
          border-radius: var(--border-radius-sm);
          border: 1px solid rgba(143, 168, 155, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sidebar-app-name {
          font-size: 1.25rem;
          font-weight: 600;
          line-height: 1.2;
          color: var(--text-primary);
        }

        .sidebar-app-sub {
          font-size: 0.75rem;
          color: var(--text-secondary);
          letter-spacing: 0.02em;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }

        .sidebar-nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: var(--border-radius-sm);
          border: none;
          background: transparent;
          color: var(--text-secondary);
          cursor: pointer;
          text-align: left;
          font-size: 0.92rem;
          font-weight: 400;
          transition: var(--transition-smooth);
          width: 100%;
        }

        .sidebar-nav-item:hover {
          background-color: var(--bg-primary);
          color: var(--text-primary);
        }

        .sidebar-nav-item.active {
          background-color: var(--color-sage-light);
          color: var(--color-sage);
          font-weight: 500;
        }

        .sidebar-icon {
          flex-shrink: 0;
        }

        .sidebar-footer-card {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-md);
          padding: 16px;
          margin-top: auto;
        }

        .assistant-status {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--color-sage);
          margin-bottom: 6px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .sparkle-icon {
          animation: spinPulse 2.5s infinite linear;
        }

        .assistant-description {
          font-size: 0.76rem;
          color: var(--text-secondary);
          line-height: 1.4;
        }

        @keyframes spinPulse {
          0% { transform: scale(1) rotate(0deg); opacity: 0.8; }
          50% { transform: scale(1.15) rotate(180deg); opacity: 1; }
          100% { transform: scale(1) rotate(360deg); opacity: 0.8; }
        }

        @media (max-width: 768px) {
          .mobile-header {
            display: flex;
          }

          .sidebar-container {
            position: fixed;
            left: 0;
            top: 0;
            bottom: 0;
            transform: translateX(-100%);
            box-shadow: 4px 0 20px rgba(0, 0, 0, 0.05);
          }

          .sidebar-container.open {
            transform: translateX(0);
          }

          .sidebar-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: rgba(0, 0, 0, 0.1);
            backdrop-filter: blur(2px);
            z-index: 90;
          }
        }
      `}</style>
    </>
  );
}
