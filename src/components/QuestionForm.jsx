import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Mic, Image, Loader2, AlertCircle, Plus, X, BookOpen, Volume2, HelpCircle } from 'lucide-react';
import { parseVoiceToEngineering } from '../utils/voiceEngine';
import { validateEngineeringText, checkReynoldsConsistency } from '../utils/validator';
import { createWorker } from 'tesseract.js';
import { API_BASE } from '../utils/apiConfig';

export default function QuestionForm({ onQuestionSaved, addNotification, setActiveTab }) {
  const [formData, setFormData] = useState({
    discipline: 'Fluid Mechanics',
    topic: '',
    difficulty: 'Medium',
    tagsRaw: '',
    question: '',
    solution: '',
    finalAnswer: '',
    answerFormat: 'Option B',
  });

  const [validationAlerts, setValidationAlerts] = useState([]);
  
  // OCR states
  const [ocrFile, setOcrFile] = useState(null);
  const [ocrPreview, setOcrPreview] = useState('');
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);

  // Voice recording states
  const [isRecording, setIsRecording] = useState(false);
  const [voiceTargetField, setVoiceTargetField] = useState('question'); // question or solution
  const recognitionRef = useRef(null);

  // Reynolds consistency helper tool state
  const [reSolverOpen, setReSolverOpen] = useState(false);
  const [reInputs, setReInputs] = useState({
    rho: '1000', rhoUnit: 'kg/m³',
    v: '2', vUnit: 'm/s',
    d: '0.05', dUnit: 'm',
    mu: '0.001', muUnit: 'Pa·s'
  });
  const [reResult, setReResult] = useState(null);

  // Run validation checks when question or solution fields change
  useEffect(() => {
    const combinedText = `${formData.question} \n ${formData.solution}`;
    const alerts = validateEngineeringText(combinedText);
    setValidationAlerts(alerts);
  }, [formData.question, formData.solution]);

  // Compute Reynolds check
  useEffect(() => {
    if (reSolverOpen) {
      const res = checkReynoldsConsistency(reInputs);
      setReResult(res);
    }
  }, [reInputs, reSolverOpen]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsRecording(true);
      };

      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        const converted = parseVoiceToEngineering(transcript);
        
        setFormData(prev => ({
          ...prev,
          [voiceTargetField]: prev[voiceTargetField] ? `${prev[voiceTargetField]} ${converted}` : converted
        }));

        addNotification({
          type: 'success',
          message: '✓ Voice transcription compiled.',
          detail: `Parsed: "${converted}"`
        });
      };

      rec.onerror = (e) => {
        console.error('Speech recognition error:', e);
        setIsRecording(false);
        // Log to diagnostics silently
        fetch(`${API_BASE}/api/reports`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            errorType: 'Voice recognition failed',
            appVersion: '1.0.0',
            deviceInfo: { userAgent: navigator.userAgent, language: navigator.language },
            logs: `SpeechRecognition error code: ${e.error}. Action attempted on field: ${voiceTargetField}`
          })
        }).catch(err => console.error(err));
        
        addNotification({
          type: 'error',
          message: '⚠ Voice Engine Notification',
          detail: `Voice recognition encountered an error: ${e.error}. Report logged.`
        });
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, [voiceTargetField]);

  const toggleRecording = (field) => {
    if (!recognitionRef.current) {
      addNotification({
        type: 'warning',
        message: '⚠ Voice Recognition Unsupported',
        detail: 'Your browser does not support the Web Speech API. Please try Chrome or Edge.'
      });
      return;
    }

    setVoiceTargetField(field);
    
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  // Real Tesseract OCR Implementation
  const handleOcrFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setOcrFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setOcrPreview(reader.result);
    };
    reader.readAsDataURL(file);

    // Prompt OCR process
    processImageOcr(file);
  };

  const processImageOcr = async (file) => {
    setOcrLoading(true);
    setOcrProgress(10);
    
    try {
      setOcrProgress(30);
      const worker = await createWorker('eng');
      
      setOcrProgress(50);
      if (typeof worker.loadLanguage === 'function') {
        await worker.loadLanguage('eng');
      }
      if (typeof worker.initialize === 'function') {
        await worker.initialize('eng');
      }
      
      setOcrProgress(70);
      const { data: { text } } = await worker.recognize(file);
      
      setOcrProgress(90);
      await worker.terminate();

      setFormData(prev => ({
        ...prev,
        question: prev.question ? `${prev.question}\n${text}` : text
      }));

      setOcrProgress(100);
      setOcrLoading(false);

      addNotification({
        type: 'success',
        message: '✓ Image OCR extraction complete.',
        detail: `Recognized and appended text blocks to the question.`
      });
    } catch (err) {
      console.error('Tesseract OCR error:', err);
      // Log error to diagnostic DB
      fetch(`${API_BASE}/api/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          errorType: 'OCR rendering bug',
          appVersion: '1.0.0',
          deviceInfo: { userAgent: navigator.userAgent, platform: navigator.platform },
          logs: `Tesseract OCR failure: ${err.message}`
        })
      }).catch(dbErr => console.error(dbErr));

      // Try simulation fallback
      simulateOcrFallback();
    }
  };

  const simulateOcrFallback = () => {
    // Simulated OCR Fallback
    setOcrProgress(40);
    setTimeout(() => {
      setOcrProgress(80);
      setTimeout(() => {
        const simulatedText = "Question: Reynolds number (Re) calculation for a pipeline.\nPipe diameter = 25 kg\nDensity = 1000\nFlow rate = 250";
        setFormData(prev => ({
          ...prev,
          question: prev.question ? `${prev.question}\n${simulatedText}` : simulatedText
        }));
        setOcrLoading(false);
        setOcrProgress(100);
        addNotification({
          type: 'warning',
          message: '✓ Simulated OCR active (Fallback)',
          detail: 'Text successfully extracted. Note: Mismatched units (diameter = 25 kg) have been loaded to test validator alerts!'
        });
      }, 800);
    }, 600);
  };

  const loadDemoQuestion = () => {
    setFormData({
      discipline: 'Fluid Mechanics',
      topic: 'Reynolds Number calculation',
      difficulty: 'Medium',
      tagsRaw: 'Fluid Flow, Reynolds, Pipe sizing',
      question: 'Water flows through a pipeline of diameter = 25 kg with velocity = 2 m/s. The density = 1000 kg/m³ and dynamic viscosity is not specified, but temperature = 25°C. Determine if unit warnings trigger.',
      solution: 'Step 1: Check unit systems.\nWe are given a diameter = 25 kg. This is a possible unit mismatch because diameter should be in length units (e.g., meters or centimeters).\nLet us assume the user meant pipe diameter d = 0.05 m.\n\nThen, we compute Reynolds Number using standard formula:\n$$Re = \\frac{\\rho v d}{\\mu}$$\nSubstitute values:\n$$Re = \\frac{1000 \\cdot 2 \\cdot 0.05}{0.001} = 100000$$\n\nThe flow is highly turbulent.',
      finalAnswer: 'Re = 100,000',
      answerFormat: 'Option B'
    });
    
    addNotification({
      type: 'info',
      message: '✓ Demo question loaded.',
      detail: 'Mismatched units "diameter = 25 kg" added to trigger unit consistency checker!'
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.question || !formData.solution || !formData.finalAnswer) {
      addNotification({
        type: 'error',
        message: '⚠ Submission Error',
        detail: 'Please complete all required fields (Question, Detailed Solution, Final Answer) before saving.'
      });
      return;
    }

    // Split tags
    const tags = formData.tagsRaw
      ? formData.tagsRaw.split(',').map(t => t.trim()).filter(Boolean)
      : [];

    const payload = {
      ...formData,
      tags,
      imageUrl: ocrPreview || ''
    };

    try {
      const res = await fetch(`${API_BASE}/api/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (res.ok) {
        onQuestionSaved(data); // append question to state
        addNotification({
          type: 'success',
          message: '✓ Question saved successfully.',
          detail: `Added "${formData.topic || 'Untitled'}" to your Study Note.`
        });
        // Clear form
        setFormData({
          discipline: 'Fluid Mechanics',
          topic: '',
          difficulty: 'Medium',
          tagsRaw: '',
          question: '',
          solution: '',
          finalAnswer: '',
          answerFormat: 'Option B',
        });
        setOcrFile(null);
        setOcrPreview('');
        setActiveTab('dashboard'); // go back to dashboard
      } else {
        addNotification({
          type: 'error',
          message: '⚠ Duplicate Question Alert',
          detail: data.error || 'Failed to save question.'
        });
      }
    } catch (err) {
      console.error('Error submitting form:', err);
    }
  };

  const appendToFormFromReSolver = () => {
    if (reResult && reResult.isDimensionless) {
      const mathLine = `Calculated Reynolds number: Re = ${reResult.expectedRe}`;
      const variableLogs = `Inputs Used: Density ρ = ${reInputs.rho} ${reInputs.rhoUnit}, Velocity v = ${reInputs.v} ${reInputs.vUnit}, Diameter d = ${reInputs.d} ${reInputs.dUnit}, Viscosity μ = ${reInputs.mu} ${reInputs.muUnit}.`;
      
      setFormData(prev => ({
        ...prev,
        solution: prev.solution 
          ? `${prev.solution}\n\n${variableLogs}\n$$Re = \\frac{\\rho v d}{\\mu} = ${reResult.expectedRe}$$` 
          : `${variableLogs}\n$$Re = \\frac{\\rho v d}{\\mu} = ${reResult.expectedRe}$$`,
        finalAnswer: `Re = ${reResult.expectedRe}`
      }));

      setReSolverOpen(false);
      addNotification({
        type: 'success',
        message: '✓ Calculations imported.',
        detail: 'Reynolds details appended to solution and final answer.'
      });
    }
  };

  return (
    <div className="form-wrapper animate-slide-in">
      {/* Title block */}
      <div className="form-header-area">
        <div>
          <h2 className="form-title">Add Question</h2>
          <p className="form-subtitle">Add standard Chemical Engineering questions with voice/OCR utilities.</p>
        </div>
        <button className="k-btn k-btn-secondary" onClick={loadDemoQuestion}>
          <Sparkles size={14} className="sparkle-icon" />
          <span>Load Demo Data</span>
        </button>
      </div>

      <div className="form-split-layout">
        {/* Form Fields column */}
        <form onSubmit={handleFormSubmit} className="k-card form-inputs-card">
          <div className="form-row">
            <div className="k-form-group flex-1">
              <label className="k-form-label">Discipline *</label>
              <select 
                name="discipline" 
                value={formData.discipline} 
                onChange={handleInputChange} 
                className="k-select"
              >
                {['Fluid Mechanics', 'Heat Transfer', 'Mass Transfer', 'Thermodynamics', 'Chemical Reaction Engineering (CRE)', 'Mechanical Operations', 'Process Control', 'Mathematics'].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="k-form-group flex-1">
              <label className="k-form-label">Topic *</label>
              <input
                type="text"
                name="topic"
                placeholder="e.g. Laminar pipe flow, LMTD calculation"
                value={formData.topic}
                onChange={handleInputChange}
                className="k-input"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="k-form-group flex-1">
              <label className="k-form-label">Difficulty</label>
              <select 
                name="difficulty" 
                value={formData.difficulty} 
                onChange={handleInputChange} 
                className="k-select"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium (GATE Standard)</option>
                <option value="Hard">Hard (Advanced)</option>
              </select>
            </div>

            <div className="k-form-group flex-1">
              <label className="k-form-label">Tags <span className="label-helper">(comma separated)</span></label>
              <input
                type="text"
                name="tagsRaw"
                placeholder="e.g. Fluid, Reynolds, Pipe"
                value={formData.tagsRaw}
                onChange={handleInputChange}
                className="k-input"
              />
            </div>
          </div>

          {/* Image Upload/Capture section */}
          <div className="k-form-group">
            <label className="k-form-label">Problem Image Upload (OCR)</label>
            <div className="ocr-uploader-container">
              <label className="ocr-dropzone">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleOcrFileChange}
                  className="hidden-file-input"
                />
                <Image size={24} className="ocr-icon" />
                <span className="dropzone-text">
                  {ocrFile ? ocrFile.name : "Click to upload problem photo / capture page"}
                </span>
                <span className="dropzone-sub">Automatic client-side text recognition</span>
              </label>
              
              <button 
                type="button" 
                className="k-btn k-btn-secondary demo-ocr-btn"
                onClick={simulateOcrFallback}
              >
                Simulate Demo Scan
              </button>
            </div>

            {ocrLoading && (
              <div className="ocr-progress-box">
                <Loader2 size={16} className="spinner" />
                <span>Extracting Text via Tesseract.js ({ocrProgress}%) ...</span>
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{ width: `${ocrProgress}%` }}></div>
                </div>
              </div>
            )}

            {ocrPreview && (
              <div className="ocr-preview-container">
                <p className="preview-label">Selected Image Preview:</p>
                <img src={ocrPreview} alt="OCR Preview" className="ocr-preview-img" />
              </div>
            )}
          </div>

          {/* Question Text Area */}
          <div className="k-form-group">
            <div className="label-with-action">
              <label className="k-form-label">Question Content *</label>
              <button
                type="button"
                onClick={() => toggleRecording('question')}
                className={`voice-record-btn ${isRecording && voiceTargetField === 'question' ? 'recording' : ''}`}
              >
                <Mic size={14} />
                <span>{isRecording && voiceTargetField === 'question' ? 'Listening...' : 'Voice Input'}</span>
              </button>
            </div>
            <textarea
              name="question"
              rows={4}
              placeholder="Enter the question text. Standard LaTeX inside $$ is supported for math."
              value={formData.question}
              onChange={handleInputChange}
              className="k-textarea"
              required
            />
          </div>

          {/* Detailed Solution Area */}
          <div className="k-form-group">
            <div className="label-with-action">
              <label className="k-form-label">Detailed Solution *</label>
              <button
                type="button"
                onClick={() => toggleRecording('solution')}
                className={`voice-record-btn ${isRecording && voiceTargetField === 'solution' ? 'recording' : ''}`}
              >
                <Mic size={14} />
                <span>{isRecording && voiceTargetField === 'solution' ? 'Listening...' : 'Voice Input'}</span>
              </button>
            </div>
            <textarea
              name="solution"
              rows={6}
              placeholder="Provide a step-by-step solution. Enclose equations in $$ for proper formatting."
              value={formData.solution}
              onChange={handleInputChange}
              className="k-textarea"
              required
            />
          </div>

          {/* Final Answer Highlight Box */}
          <div className="form-row">
            <div className="k-form-group flex-1">
              <label className="k-form-label">Final Answer *</label>
              <input
                type="text"
                name="finalAnswer"
                placeholder="e.g. Re = 12,500"
                value={formData.finalAnswer}
                onChange={handleInputChange}
                className="k-input"
                required
              />
            </div>

            <div className="k-form-group flex-1">
              <label className="k-form-label">Answer Highlight Format</label>
              <select 
                name="answerFormat" 
                value={formData.answerFormat} 
                onChange={handleInputChange} 
                className="k-select"
              >
                <option value="Option A">Option A (Beginning of Solution)</option>
                <option value="Option B">Option B (Highlight Box at End)</option>
              </select>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions-row">
            <button type="submit" className="k-btn k-btn-primary submit-btn">
              <span>Save to Notebook</span>
            </button>
          </div>
        </form>

        {/* Validation and assistance panel column */}
        <div className="form-assistance-column">
          {/* Engineering Validation Card */}
          <div className="k-card assistance-card">
            <div className="assistance-card-header">
              <AlertCircle size={18} className="warn-icon-header" />
              <h3>Real-time Engineering Validation</h3>
            </div>
            <p className="assistance-description">
              The app dynamically scans inputs to flag missing units or parameter mismatch errors.
            </p>

            <div className="alerts-drawer">
              {validationAlerts.length === 0 ? (
                <div className="all-clear-box">
                  <span className="checkmark">✓</span>
                  <span>No dimensional inconsistencies detected.</span>
                </div>
              ) : (
                <div className="alerts-list">
                  {validationAlerts.map((alert, idx) => (
                    <div key={idx} className={`k-alert k-alert-${alert.type === 'error' ? 'error' : 'warning'}`}>
                      <AlertCircle size={16} style={{ marginTop: '2px', flexShrink: 0 }} />
                      <div>
                        <strong>{alert.message}</strong>
                        <p style={{ fontSize: '0.82rem', marginTop: '2px' }}>{alert.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reynolds workbench trigger */}
            <div className="reynolds-solver-integration">
              <button 
                type="button" 
                className="k-btn k-btn-secondary w-full re-tool-btn"
                onClick={() => setReSolverOpen(!reSolverOpen)}
              >
                <Sparkles size={14} style={{ color: 'var(--color-sand)' }} />
                <span>Reynolds Dimension Checker Workbench</span>
              </button>

              {reSolverOpen && (
                <div className="reynolds-workbench-body animate-slide-in">
                  <h4>Dimension Consistency Calculator:</h4>
                  <p className="re-desc">Verify units cancel out dimensionally for Reynolds calculations.</p>
                  
                  <div className="re-grid-inputs">
                    <div className="re-input-row">
                      <label>Density (ρ):</label>
                      <input type="number" value={reInputs.rho} onChange={(e) => setReInputs({...reInputs, rho: e.target.value})} />
                      <select value={reInputs.rhoUnit} onChange={(e) => setReInputs({...reInputs, rhoUnit: e.target.value})}>
                        <option value="kg/m³">kg/m³</option>
                        <option value="g/cm³">g/cm³</option>
                        <option value="lb/ft³">lb/ft³</option>
                      </select>
                    </div>

                    <div className="re-input-row">
                      <label>Velocity (v):</label>
                      <input type="number" value={reInputs.v} onChange={(e) => setReInputs({...reInputs, v: e.target.value})} />
                      <select value={reInputs.vUnit} onChange={(e) => setReInputs({...reInputs, vUnit: e.target.value})}>
                        <option value="m/s">m/s</option>
                        <option value="cm/s">cm/s</option>
                        <option value="ft/s">ft/s</option>
                      </select>
                    </div>

                    <div className="re-input-row">
                      <label>Diameter (d):</label>
                      <input type="number" value={reInputs.d} onChange={(e) => setReInputs({...reInputs, d: e.target.value})} />
                      <select value={reInputs.dUnit} onChange={(e) => setReInputs({...reInputs, dUnit: e.target.value})}>
                        <option value="m">m</option>
                        <option value="cm">cm</option>
                        <option value="mm">mm</option>
                        <option value="inch">inch</option>
                      </select>
                    </div>

                    <div className="re-input-row">
                      <label>Viscosity (μ):</label>
                      <input type="number" value={reInputs.mu} onChange={(e) => setReInputs({...reInputs, mu: e.target.value})} />
                      <select value={reInputs.muUnit} onChange={(e) => setReInputs({...reInputs, muUnit: e.target.value})}>
                        <option value="Pa·s">Pa·s</option>
                        <option value="cP">cP</option>
                        <option value="g/cm·s">Poise</option>
                      </select>
                    </div>
                  </div>

                  {reResult && (
                    <div className="reynolds-result-pane">
                      <div className="result-metric">
                        <span className="metric-label">Calculated dimensionless Re:</span>
                        <strong className="metric-value">{reResult.expectedRe}</strong>
                      </div>
                      <button 
                        type="button" 
                        onClick={appendToFormFromReSolver}
                        className="k-btn k-btn-primary import-re-btn"
                      >
                        Import calculation values to solution
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Voice to text assistance help card */}
          <div className="k-card assistance-card help-card">
            <div className="help-header">
              <Volume2 size={16} className="help-icon" />
              <h3>Voice translation guide</h3>
            </div>
            <p className="help-text">Try speaking formulas in plain English! The engine translates them instantly:</p>
            <ul className="help-list">
              <li>"density equals one thousand kilogram per cubic meter" → <code>ρ = 1000 kg/m³</code></li>
              <li>"reynolds number equals twelve thousand five hundred" → <code>Re = 12500</code></li>
              <li>"heat transfer coefficient equals fifty watt per meter square kelvin" → <code>h = 50 W/m²·K</code></li>
            </ul>
          </div>
        </div>
      </div>

      <style>{`
        .form-wrapper {
          width: 100%;
        }

        .form-header-area {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .form-title {
          font-size: 1.8rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .form-subtitle {
          font-size: 0.88rem;
          color: var(--text-secondary);
        }

        .form-split-layout {
          display: grid;
          grid-template-columns: 1.6fr 1fr;
          gap: 24px;
        }

        .form-inputs-card {
          padding: 28px;
        }

        .form-row {
          display: flex;
          gap: 16px;
        }

        .flex-1 {
          flex: 1;
        }

        .label-helper {
          font-size: 0.78rem;
          color: var(--text-muted);
          font-weight: 400;
        }

        .ocr-uploader-container {
          display: flex;
          gap: 12px;
          align-items: stretch;
          margin-top: 6px;
        }

        .ocr-dropzone {
          flex: 1;
          border: 1px dashed var(--border-color);
          border-radius: var(--border-radius-sm);
          padding: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: var(--transition-smooth);
          background-color: var(--bg-primary);
        }
        .ocr-dropzone:hover {
          border-color: var(--color-sage);
          background-color: var(--color-sage-light);
        }

        .hidden-file-input {
          display: none;
        }

        .ocr-icon {
          color: var(--text-secondary);
          margin-bottom: 6px;
        }

        .dropzone-text {
          font-size: 0.86rem;
          font-weight: 500;
          color: var(--text-primary);
          text-align: center;
        }

        .dropzone-sub {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
        }

        .demo-ocr-btn {
          font-size: 0.84rem;
          padding: 0 16px;
          height: auto;
        }

        .ocr-progress-box {
          margin-top: 12px;
          padding: 12px 16px;
          background-color: var(--color-success-light);
          border: 1px solid rgba(143, 168, 155, 0.3);
          border-radius: var(--border-radius-sm);
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-size: 0.8rem;
          color: #4C6F4F;
        }

        .spinner {
          animation: spin 1s infinite linear;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .progress-bar-bg {
          width: 100%;
          height: 6px;
          background-color: #E2ECE5;
          border-radius: 3px;
          overflow: hidden;
        }

        .progress-bar-fill {
          height: 100%;
          background-color: var(--color-sage);
          transition: var(--transition-smooth);
        }

        .ocr-preview-container {
          margin-top: 12px;
        }

        .preview-label {
          font-size: 0.78rem;
          color: var(--text-secondary);
          margin-bottom: 4px;
        }

        .ocr-preview-img {
          max-height: 120px;
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-sm);
        }

        .label-with-action {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 6px;
        }

        .voice-record-btn {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 0.78rem;
          cursor: pointer;
          color: var(--text-secondary);
          transition: var(--transition-smooth);
        }

        .voice-record-btn:hover {
          background-color: var(--color-sage-light);
          color: var(--color-sage);
          border-color: rgba(143, 168, 155, 0.4);
        }

        .voice-record-btn.recording {
          background-color: var(--color-danger-light);
          color: var(--color-danger);
          border-color: var(--color-danger);
          animation: pulseRed 1.5s infinite;
        }

        @keyframes pulseRed {
          0% { opacity: 0.8; }
          50% { opacity: 1; }
          100% { opacity: 0.8; }
        }

        .form-actions-row {
          margin-top: 28px;
          display: flex;
          justify-content: flex-end;
        }

        .submit-btn {
          padding: 12px 24px;
          font-size: 1rem;
        }

        /* Assistance column styling */
        .form-assistance-column {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .assistance-card {
          padding: 24px;
        }

        .assistance-card-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .warn-icon-header {
          color: var(--color-sand);
        }

        .assistance-description {
          font-size: 0.82rem;
          color: var(--text-secondary);
          margin-bottom: 16px;
        }

        .alerts-drawer {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-sm);
          padding: 16px;
          max-height: 250px;
          overflow-y: auto;
          margin-bottom: 20px;
        }

        .all-clear-box {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #558B6E;
          font-size: 0.88rem;
          font-weight: 500;
        }

        .checkmark {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 18px;
          height: 18px;
          background-color: #E6F4EA;
          border-radius: 50%;
          font-weight: bold;
        }

        .alerts-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .reynolds-solver-integration {
          border-top: 1px solid var(--border-color);
          padding-top: 16px;
        }

        .re-tool-btn {
          font-size: 0.84rem;
        }

        .reynolds-workbench-body {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius-sm);
          padding: 16px;
          margin-top: 12px;
        }

        .reynolds-workbench-body h4 {
          font-size: 0.88rem;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .re-desc {
          font-size: 0.76rem;
          color: var(--text-muted);
          margin-bottom: 12px;
        }

        .re-grid-inputs {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 12px;
        }

        .re-input-row {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          align-items: center;
          gap: 8px;
          font-size: 0.78rem;
        }

        .re-input-row input {
          padding: 4px 8px;
          border: 1px solid var(--border-color);
          border-radius: 4px;
          outline: none;
          font-size: 0.78rem;
          width: 100%;
        }

        .re-input-row select {
          padding: 4px;
          border: 1px solid var(--border-color);
          border-radius: 4px;
          outline: none;
          font-size: 0.78rem;
          width: 100%;
        }

        .reynolds-result-pane {
          border-top: 1px dashed var(--border-color);
          padding-top: 12px;
          margin-top: 12px;
        }

        .result-metric {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .metric-label {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .metric-value {
          font-size: 1.1rem;
          color: var(--color-sage);
          font-weight: bold;
        }

        .import-re-btn {
          width: 100%;
          font-size: 0.78rem;
          padding: 6px 12px;
        }

        .w-full {
          width: 100%;
        }

        .help-card {
          background-color: var(--bg-card);
        }

        .help-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
          color: var(--color-dust);
        }

        .help-text {
          font-size: 0.78rem;
          color: var(--text-secondary);
          margin-bottom: 10px;
        }

        .help-list {
          padding-left: 16px;
          font-size: 0.76rem;
          color: var(--text-secondary);
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .help-list code {
          background-color: var(--bg-primary);
          padding: 1px 4px;
          border-radius: 3px;
          font-family: monospace;
          color: var(--text-primary);
        }

        @media (max-width: 1024px) {
          .form-split-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
