import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Sidebar.css';

const STUDENT_LINKS = [
  { to: '/student/dashboard',  icon: '🏠', label: 'Dashboard'        },
  { to: '/student/games',      icon: '🎮', label: 'General Games'    },
  { to: '/student/class',      icon: '🏫', label: 'Class'            },
  { to: '/student/lessons',    icon: '📽️', label: 'Recorded Lectures' },
  { to: '/student/live',       icon: '🎥', label: 'Live Class'       },
  { to: '/student/leaderboard',icon: '🏆', label: 'Leaderboard'      },
];

const TEACHER_LINKS = [
  { to: '/teacher/dashboard', icon: '🏠', label: 'Dashboard' },
  { to: '/teacher/educator',  icon: '📊', label: 'Educator Portal' },
  { to: '/teacher/students',  icon: '👨‍🎓', label: 'Students' },
  { to: '/teacher/schedule',  icon: '📅', label: 'Schedule' },
];

const PARENT_LINKS = [
  { to: '/parent/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/parent/report', icon: '🤖', label: 'AI Report' },
];

function Sidebar({ collapsed = false, onToggle }) {
  const { user } = useAuth();
  const location = useLocation();
  const links = user?.role === 'teacher' ? TEACHER_LINKS : user?.role === 'parent' ? PARENT_LINKS : STUDENT_LINKS;

  return (
    <>
      {/* Mobile overlay */}
      {!collapsed && (
        <div className="sidebar-overlay show-mobile-only" onClick={onToggle} />
      )}

      <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <nav className="sidebar-nav">
          {links.map((link) => {
            const isActive =
              location.pathname === link.to ||
              (link.to !== '/student/dashboard' &&
                link.to !== '/teacher/dashboard' &&
                link.to !== '/parent/dashboard' &&
                location.pathname.startsWith(link.to));

            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={`sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
                onClick={onToggle}
                title={link.label}
              >
                <span className="sidebar-icon">{link.icon}</span>
                <span className="sidebar-label">{link.label}</span>
                {link.label === 'Live Class' && (
                  <span className="sidebar-live-dot"></span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom decoration */}
        <div className="sidebar-footer">
          <div className="sidebar-decoration">
            <span className="sidebar-deco-emoji">🌟</span>
            <span className="sidebar-deco-text">Keep Learning!</span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
