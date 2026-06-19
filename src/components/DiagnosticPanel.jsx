import React, { useState, useEffect } from 'react';
import { Terminal, Send, CheckCircle2, ShieldAlert, Cpu, HardDrive, Clock, AlertTriangle } from 'lucide-react';
import { API_BASE } from '../utils/apiConfig';

export default function DiagnosticPanel({ addNotification }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [systemSpec, setSystemSpec] = useState({});

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/reports`);
      if (res.ok) {
        const data = await res.json();
        setReports(data);
      }
    } catch (err) {
      console.error('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
    
    // Retrieve basic local device specifications
    setSystemSpec({
      browser: navigator.userAgent.includes('Chrome') ? 'Google Chrome' : navigator.userAgent.includes('Firefox') ? 'Mozilla Firefox' : 'Web Browser',
      platform: navigator.platform || 'Unknown OS',
      language: navigator.language || 'en-US',
      screenResolution: `${window.screen.width} x ${window.screen.height}`,
      appVersion: '1.0.0 (Stable)',
      connection: navigator.onLine ? 'Connected (Online)' : 'Offline'
    });
  }, []);

  const handleCreateMockReport = async (errorType) => {
    let mockLogs = '';
    if (errorType === 'Voice recognition failed') {
      mockLogs = 'Web Speech API error code: no-speech. Recognition timed out after 10000ms. Mic input sensitivity below threshold.';
    } else if (errorType === 'Formula rendering bug') {
      mockLogs = 'KaTeX parse error: Expected group or character but found EOF at end of input. Source string: $$Re = \\frac{\\rho v d}{\\mu';
    } else {
      mockLogs = 'Unit Validation Engine error: Assignment parsing failed. Variable key evaluated as empty array index. Regex capture group 3 out of bounds.';
    }

    try {
      const payload = {
        errorType,
        appVersion: '1.0.0',
        deviceInfo: {
          browser: systemSpec.browser,
          platform: systemSpec.platform,
          resolution: systemSpec.screenResolution
        },
        logs: mockLogs
      };

      const res = await fetch(`${API_BASE}/api/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setReports(prev => [data, ...prev]);
        addNotification({
          type: 'warning',
          message: '⚠ Diagnostic Log Registered',
          detail: `Local alert: "${errorType}" recorded. Click "Send Report" below to dispatch to developer.`
        });
      }
    } catch (err) {
      console.error('Error creating mock report:', err);
    }
  };

  const handleSendReportToDeveloper = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/api/reports/${id}/send`, {
        method: 'PUT'
      });
      if (res.ok) {
        const updated = await res.json();
        setReports(prev => prev.map(r => (r._id === id || r.id === id) ? updated : r));
        addNotification({
          type: 'success',
          message: '✓ Diagnostic Report Dispatched.',
          detail: 'Report successfully transmitted. Thank you for your feedback!'
        });
      }
    } catch (err) {
      console.error('Error sending report:', err);
    }
  };

  return (
    <div className="diagnostics-wrapper animate-slide-in">
      {/* Title area */}
      <div className="diag-header-area">
        <div>
          <h2 className="diag-title">System Diagnostics Center</h2>
          <p className="diag-subtitle">Monitor application system diagnostics, speech engines, and submit crash reports.</p>
        </div>
      </div>

      <div className="diag-grid-layout">
        {/* System parameters spec card */}
        <div className="k-card system-info-card">
          <div className="card-lbl-section">
            <Cpu size={16} className="section-ic" />
            <span>Device Specifications</span>
          </div>
          
          <div className="spec-table">
            <div className="spec-row">
              <span className="spec-key">App Environment:</span>
              <span className="spec-val">{systemSpec.appVersion}</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Operating System:</span>
              <span className="spec-val">{systemSpec.platform}</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Client Browser:</span>
              <span className="spec-val">{systemSpec.browser}</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Display Resolution:</span>
              <span className="spec-val">{systemSpec.screenResolution}</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Network Status:</span>
              <span className="spec-val">{systemSpec.connection}</span>
            </div>
          </div>

          <div className="trigger-simulations">
            <span className="sim-lbl">Simulate Device Failures:</span>
            <div className="sim-buttons">
              <button 
                className="k-btn k-btn-secondary sim-btn"
                onClick={() => handleCreateMockReport('Voice recognition failed')}
              >
                Mock Mic Error
              </button>
              <button 
                className="k-btn k-btn-secondary sim-btn"
                onClick={() => handleCreateMockReport('Formula rendering bug')}
              >
                Mock KaTeX Error
              </button>
              <button 
                className="k-btn k-btn-secondary sim-btn"
                onClick={() => handleCreateMockReport('Unit validation error')}
              >
                Mock Parser Error
              </button>
            </div>
          </div>
        </div>

        {/* Diagnostic Logs Deck */}
        <div className="k-card diag-logs-card">
          <div className="card-lbl-section">
            <Terminal size={16} className="section-ic" />
            <span>Diagnostic Logs Dashboard</span>
          </div>

          <div className="logs-scroll-pane">
            {loading && reports.length === 0 ? (
              <div className="log-loading-box">Loading logs...</div>
            ) : reports.length === 0 ? (
              <div className="logs-empty">
                <ShieldAlert size={32} style={{ color: 'var(--text-muted)', marginBottom: '8px' }} />
                <span>No diagnostic reports in queue.</span>
                <p>Use simulation buttons to load test reports.</p>
              </div>
            ) : (
              <div className="reports-stack">
                {reports.map(rep => {
                  const repId = rep._id || rep.id;
                  const dateText = new Date(rep.timestamp).toLocaleString();
                  const isSent = rep.status === 'Sent to Developer';

                  return (
                    <div key={repId} className="report-item">
                      <div className="report-item-header">
                        <div className="report-badge-n-time">
                          <span className="report-type-badge">
                            <AlertTriangle size={12} style={{ marginRight: '4px' }} />
                            {rep.errorType}
                          </span>
                          <span className="report-time">
                            <Clock size={12} style={{ marginRight: '4px' }} />
                            {dateText}
                          </span>
                        </div>
                        
                        <div className="report-status-badge">
                          {isSent ? (
                            <span className="status-sent">
                              <CheckCircle2 size={12} style={{ marginRight: '4px' }} />
                              Sent
                            </span>
                          ) : (
                            <button
                              onClick={() => handleSendReportToDeveloper(repId)}
                              className="k-btn k-btn-primary send-report-btn"
                            >
                              <Send size={10} />
                              <span>Send Report</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="report-logs-console">
                        <code>{rep.logs}</code>
                      </div>

                      {rep.deviceInfo && (
                        <div className="report-device-meta">
                          <span>Device: {rep.deviceInfo.platform} | Agent: {rep.deviceInfo.browser}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .diagnostics-wrapper {
          width: 100%;
        }

        .diag-header-area {
          margin-bottom: 30px;
        }

        .diag-title {
          font-size: 1.8rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .diag-subtitle {
          font-size: 0.88rem;
          color: var(--text-secondary);
        }

        .diag-grid-layout {
          display: grid;
          grid-template-columns: 1fr 1.5fr;
          gap: 24px;
        }

        .card-lbl-section {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-family-display);
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--text-secondary);
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 14px;
          margin-bottom: 20px;
        }

        .section-ic {
          color: var(--color-sage);
        }

        .spec-table {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 30px;
        }

        .spec-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.88rem;
          border-bottom: 1px dashed var(--border-color);
          padding-bottom: 6px;
        }

        .spec-key {
          color: var(--text-secondary);
          font-weight: 500;
        }

        .spec-val {
          color: var(--text-primary);
          font-weight: 600;
        }

        .trigger-simulations {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-sm);
          padding: 16px;
        }

        .sim-lbl {
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--text-secondary);
          display: block;
          margin-bottom: 12px;
        }

        .sim-buttons {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .sim-btn {
          font-size: 0.78rem;
          padding: 8px 12px;
        }

        .logs-scroll-pane {
          max-height: 480px;
          overflow-y: auto;
          padding-right: 4px;
        }

        .logs-empty {
          text-align: center;
          padding: 80px 20px;
          color: var(--text-secondary);
        }

        .logs-empty p {
          font-size: 0.78rem;
          color: var(--text-muted);
          margin-top: 4px;
        }

        .reports-stack {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .report-item {
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-sm);
          padding: 14px;
          background-color: var(--bg-primary);
        }

        .report-item-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
          flex-wrap: wrap;
          gap: 8px;
        }

        .report-badge-n-time {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .report-type-badge {
          display: inline-flex;
          align-items: center;
          font-size: 0.76rem;
          background-color: var(--color-danger-light);
          color: var(--color-danger);
          padding: 2px 8px;
          border-radius: 4px;
          border: 1px solid rgba(214, 140, 140, 0.3);
          font-weight: 500;
        }

        .report-time {
          font-size: 0.74rem;
          color: var(--text-muted);
          display: inline-flex;
          align-items: center;
        }

        .status-sent {
          display: inline-flex;
          align-items: center;
          font-size: 0.74rem;
          color: var(--color-success);
          background-color: var(--color-success-light);
          padding: 3px 8px;
          border-radius: 4px;
          border: 1px solid var(--color-success);
          font-weight: 500;
        }

        .send-report-btn {
          font-size: 0.74rem;
          padding: 4px 8px;
          border-radius: 4px;
        }

        .report-logs-console {
          background-color: #2F3336;
          color: #E2ECE5;
          padding: 10px 14px;
          border-radius: 4px;
          font-family: monospace;
          font-size: 0.8rem;
          white-space: pre-wrap;
          word-break: break-all;
          margin-bottom: 8px;
        }

        .report-device-meta {
          font-size: 0.72rem;
          color: var(--text-muted);
          text-align: right;
        }

        @media (max-width: 900px) {
          .diag-grid-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
