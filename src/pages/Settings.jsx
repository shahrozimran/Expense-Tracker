import { useState } from 'react';
import { Save, Trash2, Shield } from 'lucide-react';
import { useSettingsStore } from '../store/settingsStore';
import { setWeeklyBudget as apiSetWeeklyBudget } from '../api/sheetsApi';
import { getWeekKey } from '../utils/formatters';
import { useExpenseStore } from '../store/expenseStore';

export default function Settings() {
  const {
    currency, setCurrency,
    weeklyBudget, setWeeklyBudget,
    weeklyBudgetAlert, setWeeklyBudgetAlert,
  } = useSettingsStore();

  const addToast = useExpenseStore(s => s.addToast);

  const [budget,  setBudget]  = useState(String(weeklyBudget || ''));
  const [alertAt, setAlertAt] = useState(String(weeklyBudgetAlert || 80));
  const [saving,  setSaving]  = useState(false);

  const handleSaveBudget = async () => {
    const b = parseFloat(budget) || 0;
    setSaving(true);
    setWeeklyBudget(b);
    setWeeklyBudgetAlert(parseFloat(alertAt) || 80);
    try {
      await apiSetWeeklyBudget({ week: getWeekKey(), budget: b });
      addToast('Weekly budget saved!', 'success');
    } catch {
      addToast('Saved locally.', 'success');
    }
    setSaving(false);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Configure your expense tracker preferences</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 600 }}>

        {/* Weekly Budget */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: 'var(--violet-dim)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.125rem',
            }}>📊</div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem' }}>Weekly Budget</h3>
              <p style={{ margin: 0, fontSize: '0.8rem' }}>Set your weekly spending limit with alert threshold</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label>Budget Amount (PKR)</label>
              <div className="input-prefix">
                <span className="prefix-label">Rs</span>
                <input
                  id="weekly-budget-input"
                  type="number"
                  min="0"
                  step="500"
                  className="input"
                  placeholder="e.g. 10000"
                  value={budget}
                  onChange={e => setBudget(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Alert at Threshold</label>
              <input
                type="range"
                min="50" max="100" step="5"
                value={alertAt}
                onChange={e => setAlertAt(e.target.value)}
                style={{ width: '100%', accentColor: 'var(--violet)', margin: '4px 0' }}
              />
              <div className="flex-between">
                <span className="text-xs text-muted">50%</span>
                <span className="text-xs font-bold" style={{ color: 'var(--violet-light)' }}>
                  Alert at {alertAt}%
                </span>
                <span className="text-xs text-muted">100%</span>
              </div>
            </div>

            <button
              id="save-budget-btn"
              className="btn btn-primary btn-sm"
              style={{ alignSelf: 'flex-start', marginTop: 4 }}
              onClick={handleSaveBudget}
              disabled={saving}
            >
              <Save size={14} />
              {saving ? 'Saving…' : 'Save Budget'}
            </button>
          </div>
        </div>

        {/* Currency */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: 'var(--cyan-dim)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.125rem',
            }}>💱</div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem' }}>Display Currency</h3>
              <p style={{ margin: 0, fontSize: '0.8rem' }}>Choose how amounts are formatted</p>
            </div>
          </div>

          <div className="settings-action-wrapper">
            <div className="form-group" style={{ flex: 1, margin: 0 }}>
              <label>Currency</label>
              <select
                className="input"
                style={{ maxWidth: 220 }}
                value={currency}
                onChange={e => setCurrency(e.target.value)}
              >
                <option value="PKR">🇵🇰 PKR — Pakistani Rupee</option>
                <option value="USD">🇺🇸 USD — US Dollar</option>
                <option value="EUR">🇪🇺 EUR — Euro</option>
                <option value="GBP">🇬🇧 GBP — British Pound</option>
                <option value="AED">🇦🇪 AED — UAE Dirham</option>
              </select>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => { setCurrency(currency); addToast('Currency saved!', 'success'); }}
            >
              <Save size={14} /> Save
            </button>
          </div>
        </div>

        {/* Connection Info */}
        <div className="card" style={{ border: '1px solid var(--border-accent)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: 'var(--emerald-dim)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Shield size={17} style={{ color: 'var(--emerald)' }} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem' }}>Backend Connection</h3>
              <p style={{ margin: 0, fontSize: '0.8rem' }}>Google Sheets via Apps Script</p>
            </div>
          </div>

          <div style={{
            padding: '12px 16px',
            background: 'rgba(16,185,129,0.05)',
            borderRadius: 10,
            border: '1px solid rgba(16,185,129,0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%',
              background: 'var(--emerald)',
              boxShadow: '0 0 6px var(--emerald)',
              flexShrink: 0,
              animation: 'pulse-glow 2s infinite',
            }} />
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              Connected — API URL configured via environment variable
            </span>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="card" style={{ border: '1px solid rgba(244,63,94,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: 'var(--rose-dim)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.125rem',
            }}>⚠️</div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--rose)' }}>Danger Zone</h3>
              <p style={{ margin: 0, fontSize: '0.8rem' }}>These actions only affect local preferences, not your Google Sheets data.</p>
            </div>
          </div>
          <button
            className="btn btn-danger btn-sm"
            onClick={() => {
              localStorage.clear();
              addToast('Local settings cleared. Reload the page.', 'info');
            }}
          >
            <Trash2 size={14} /> Clear Local Settings
          </button>
        </div>

      </div>
    </div>
  );
}
