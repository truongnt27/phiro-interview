import { Boxes } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import { selectActiveJobCount } from '../../store/selectors';

export default function Header() {
  const activeJobs = useAppSelector(selectActiveJobCount);
  return (
    <header className="topbar">
      <Link to="/" className="wordmark" aria-label="Form and Field catalog">
        <span className="wordmark-mark">
          <Boxes size={17} />
        </span>
        <span>Phiro</span>
      </Link>
      <div className="topbar-center">
        <span className="topbar-dot" /> DIGITAL ASSET STUDIO{' '}
        <span className="topbar-divider">/</span> COPENHAGEN
      </div>
      <nav className="topbar-nav" aria-label="Primary navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            isActive ? 'nav-link active' : 'nav-link'
          }
        >
          Catalog
        </NavLink>
        <NavLink
          to="/jobs"
          className={({ isActive }) =>
            isActive ? 'nav-link active' : 'nav-link'
          }
        >
          Jobs{' '}
          <span className="nav-count">
            {activeJobs.toString().padStart(2, '0')}
          </span>
        </NavLink>
      </nav>
    </header>
  );
}
