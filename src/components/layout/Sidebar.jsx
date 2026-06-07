import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Receipt, BarChart3, Tag, Settings, Wallet, LogOut, X } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const navItems = [
  { to: '/',           icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/expenses',   icon: Receipt,         label: 'Expenses' },
  { to: '/reports',    icon: BarChart3,       label: 'Reports' },
  { to: '/categories', icon: Tag,             label: 'Categories' },
];

export default function Sidebar({ isOpen, onClose }) {
  const logout = useAuthStore(s => s.logout);
  return (
    <aside className={`sidebar${isOpen ? ' open' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', paddingRight: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="sidebar-logo-icon">
            <Wallet size={17} color="#fff" strokeWidth={2.5} />
          </div>
          <div className="sidebar-logo-text">
            ExpenseTrack
            <span>Personal Finance</span>
          </div>
        </div>
        <button
          className="btn btn-ghost btn-icon mobile-close-btn"
          onClick={onClose}
          title="Close Menu"
        >
          <X size={15} />
        </button>
      </div>

      {/* Main Nav */}
      <div className="nav-section" style={{ flex: 1 }}>
        <span className="nav-group-label">Main</span>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <Icon size={16} className="nav-icon" strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </div>

      {/* Bottom Nav */}
      <div className="nav-section" style={{ paddingBottom: 16 }}>
        <div className="divider" style={{ margin: '8px 0 4px' }} />
        <span className="nav-group-label">System</span>
        <NavLink
          to="/settings"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <Settings size={16} className="nav-icon" strokeWidth={2} />
          Settings
        </NavLink>
        <button
          onClick={logout}
          className="nav-item"
          style={{ color: 'var(--rose)', marginTop: 4 }}
        >
          <LogOut size={16} className="nav-icon" strokeWidth={2} />
          Logout
        </button>
      </div>
    </aside>
  );
}
