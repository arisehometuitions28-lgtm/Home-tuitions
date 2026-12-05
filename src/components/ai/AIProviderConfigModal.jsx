// Arise Tutor — AI Provider Configuration Modal (Phase 6)
import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { AI_PROVIDERS, AI_MODELS } from '../../services/ai/aiConfig';
import { Settings, ShieldCheck, Key, Server, Cpu, Clock, CheckCircle } from 'lucide-react';

export const AIProviderConfigModal = ({ isOpen, onClose, currentConfig, onSaveConfig }) => {
  const [provider, setProvider] = useState(currentConfig?.provider || AI_PROVIDERS.MOCK);
  const [model, setModel] = useState(currentConfig?.model || AI_MODELS.MOCK);
  const [apiKey, setApiKey] = useState(currentConfig?.apiKey || '');
  const [endpoint, setEndpoint] = useState(currentConfig?.endpoint || '');
  const [temperature, setTemperature] = useState(currentConfig?.temperature || 0.3);
  const [maxOutputTokens, setMaxOutputTokens] = useState(currentConfig?.maxOutputTokens || 1200);
  const [studentDailyRequests, setStudentDailyRequests] = useState(currentConfig?.rateLimits?.studentDailyRequests || 50);
  const [tutorDailyRequests, setTutorDailyRequests] = useState(currentConfig?.rateLimits?.tutorDailyRequests || 100);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    onSaveConfig({
      provider,
      model,
      apiKey: apiKey.trim(),
      endpoint: endpoint.trim(),
      temperature: parseFloat(temperature),
      maxOutputTokens: parseInt(maxOutputTokens, 10),
      rateLimits: {
        studentDailyRequests: parseInt(studentDailyRequests, 10),
        tutorDailyRequests: parseInt(tutorDailyRequests, 10),
        requestCooldownSeconds: currentConfig?.rateLimits?.requestCooldownSeconds || 2
      }
    });
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="AI Platform Provider Configuration">
      {savedSuccess ? (
        <div style={{ textAlign: 'center', padding: '32px 16px' }}>
          <CheckCircle size={44} color="var(--color-success)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Configuration Saved!</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            AI gateway and model parameters have been updated.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="glass-panel" style={{ padding: '12px 16px', background: 'rgba(2, 132, 199, 0.08)', borderColor: 'rgba(2, 132, 199, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--ocean-400)', fontWeight: 600 }}>
              <ShieldCheck size={16} />
              Provider Abstraction Architecture (Zero Vendor Lock-in)
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
              Switch dynamically between development simulation and production LLM gateways without altering application code.
            </p>
          </div>

          <div>
            <label htmlFor="aiproviderconfigmodal-active-ai-provider" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
              Active AI Provider
            </label>
            <select
              id="aiproviderconfigmodal-active-ai-provider" name="activeAiProvider"
              className="form-control"
              value={provider}
              onChange={(e) => {
                const val = e.target.value;
                setProvider(val);
                if (val === 'mock') setModel(AI_MODELS.MOCK);
                else if (val === 'openai') setModel(AI_MODELS.GPT4O_MINI);
                else if (val === 'groq') setModel(AI_MODELS.LLAMA_3_70B);
              }}
              style={{ width: '100%' }}
            >
              <option value="mock">Development Sandbox (Mock Pedagogical Provider)</option>
              <option value="openai">OpenAI API (GPT-4o Mini / GPT-4o)</option>
              <option value="groq">Groq High-Speed Gateway (Llama 3.3 70B)</option>
              <option value="custom">Custom OpenAI-Compatible Endpoint (Ollama / Local LLM)</option>
            </select>
          </div>

          <div>
            <label htmlFor="aiproviderconfigmodal-model-designation" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
              Model Designation
            </label>
            <input
              id="aiproviderconfigmodal-model-designation" name="modelDesignation"
              type="text"
              className="form-control"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g. gpt-4o-mini, llama-3.3-70b-versatile"
              style={{ width: '100%' }}
            />
          </div>

          {provider !== 'mock' && (
            <>
              <div>
                <label htmlFor="aiproviderconfigmodal-provider-api-secret-key" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Provider API Secret Key
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="aiproviderconfigmodal-provider-api-secret-key" name="providerApiSecretKey"
                    type="password"
                    className="form-control"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk-..."
                    style={{ width: '100%', paddingLeft: '32px' }}
                  />
                  <Key size={14} style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--text-muted)' }} />
                </div>
              </div>

              <div>
                <label htmlFor="aiproviderconfigmodal-custom-endpoint-url-optional" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Custom Endpoint URL (Optional)
                </label>
                <input
                  id="aiproviderconfigmodal-custom-endpoint-url-optional" name="customEndpointUrlOptional"
                  type="text"
                  className="form-control"
                  value={endpoint}
                  onChange={(e) => setEndpoint(e.target.value)}
                  placeholder="https://api.openai.com/v1/chat/completions"
                  style={{ width: '100%' }}
                />
              </div>
            </>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label htmlFor="aiproviderconfigmodal-temperature-temperature" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                Temperature ({temperature})
              </label>
              <input
                id="aiproviderconfigmodal-temperature-temperature" name="temperatureTemperature"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                style={{ width: '100%' }}
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Lower = more deterministic & factual</span>
            </div>

            <div>
              <label htmlFor="aiproviderconfigmodal-max-output-tokens" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                Max Output Tokens
              </label>
              <input
                id="aiproviderconfigmodal-max-output-tokens" name="maxOutputTokens"
                type="number"
                className="form-control"
                value={maxOutputTokens}
                onChange={(e) => setMaxOutputTokens(e.target.value)}
                min="200"
                max="4000"
                style={{ width: '100%' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label htmlFor="aiproviderconfigmodal-student-daily-request-quota" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                Student Daily Request Quota
              </label>
              <input
                id="aiproviderconfigmodal-student-daily-request-quota" name="studentDailyRequestQuota"
                type="number"
                className="form-control"
                value={studentDailyRequests}
                onChange={(e) => setStudentDailyRequests(e.target.value)}
                min="10"
                max="500"
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <label htmlFor="aiproviderconfigmodal-tutor-daily-request-quota" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                Tutor Daily Request Quota
              </label>
              <input
                id="aiproviderconfigmodal-tutor-daily-request-quota" name="tutorDailyRequestQuota"
                type="number"
                className="form-control"
                value={tutorDailyRequests}
                onChange={(e) => setTutorDailyRequests(e.target.value)}
                min="20"
                max="1000"
                style={{ width: '100%' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Configuration
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
