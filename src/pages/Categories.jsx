import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useExpenseStore } from '../store/expenseStore';
import Modal from '../components/ui/Modal';

const COLORS = [
  '#FF6B6B','#4FC3F7','#AB47BC','#FF7043','#66BB6A',
  '#FFCA28','#26C6DA','#78909C','#EC407A','#7E57C2','#29B6F6','#D4E157',
];

const ICONS = ['🍔','🚗','🛍️','📃','💊','🎬','📚','💼','☕','🏠','✈️','🎮','🏋️','🐾','💄','🧴'];

export default function Categories() {
  const categories = useExpenseStore(s => s.categories);
  const addCategory = useExpenseStore(s => s.addCategory);
  const deleteCategory = useExpenseStore(s => s.deleteCategory);

  const [showModal, setShowModal] = useState(false);
  const [newCat, setNewCat] = useState({ name: '', icon: '💼', color: COLORS[0] });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const handleAdd = async () => {
    if (!newCat.name.trim()) return;
    setSaving(true);
    const ok = await addCategory(newCat);
    setSaving(false);
    if (ok) {
      setNewCat({ name: '', icon: '💼', color: COLORS[0] });
      setShowModal(false);
    }
  };

  const handleDelete = (name) => {
    if (confirmDelete === name) {
      deleteCategory(name);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(name);
      setTimeout(() => setConfirmDelete(null), 2500);
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="page-subtitle">Organize your expenses by type</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)} id="add-category-btn">
          <Plus size={16} /> Add Category
        </button>
      </div>

      <div className="grid grid-3 stagger">
        {categories.map(cat => (
          <div key={cat.name} className="card slide-up" style={{ cursor: 'default' }}>
            <div className="flex-between">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 48, height: 48,
                  borderRadius: 12,
                  background: `${cat.color}20`,
                  border: `1px solid ${cat.color}40`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.5rem',
                }}>
                  {cat.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 600 }}>{cat.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                    <div style={{
                      width: 10, height: 10, borderRadius: '50%',
                      background: cat.color, flexShrink: 0,
                    }} />
                    <span className="text-xs text-muted">{cat.color}</span>
                  </div>
                </div>
              </div>
              <button
                className={`btn btn-icon ${confirmDelete === cat.name ? 'btn-danger' : 'btn-ghost'}`}
                title={confirmDelete === cat.name ? 'Confirm delete' : 'Delete category'}
                onClick={() => handleDelete(cat.name)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Category Modal */}
      {showModal && (
        <Modal
          title="New Category"
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAdd} disabled={saving || !newCat.name.trim()}>
                {saving ? 'Adding…' : 'Add Category'}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label>Name</label>
            <input
              className="input"
              placeholder="e.g. Groceries"
              value={newCat.name}
              onChange={e => setNewCat(p => ({ ...p, name: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label>Icon</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {ICONS.map(icon => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setNewCat(p => ({ ...p, icon }))}
                  style={{
                    width: 40, height: 40,
                    borderRadius: 8,
                    fontSize: '1.3rem',
                    border: newCat.icon === icon ? '2px solid var(--accent-purple)' : '1px solid var(--border)',
                    background: newCat.icon === icon ? 'var(--accent-purple-dim)' : 'var(--bg-input)',
                    cursor: 'pointer',
                  }}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Color</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setNewCat(p => ({ ...p, color }))}
                  style={{
                    width: 32, height: 32,
                    borderRadius: '50%',
                    background: color,
                    border: newCat.color === color ? '3px solid #fff' : '3px solid transparent',
                    outline: newCat.color === color ? `2px solid ${color}` : 'none',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '14px 16px',
            background: 'var(--bg-tertiary)',
            borderRadius: 10,
            border: '1px solid var(--border)',
          }}>
            <span className="text-muted text-sm">Preview:</span>
            <span
              className="badge"
              style={{
                background: `${newCat.color}20`,
                color: newCat.color,
                border: `1px solid ${newCat.color}40`,
                fontSize: '0.875rem', padding: '4px 12px',
              }}
            >
              {newCat.icon} {newCat.name || 'Category'}
            </span>
          </div>
        </Modal>
      )}
    </div>
  );
}
