import { Link, useLocation } from 'react-router-dom';

const tabs = [
  { path: '/', icon: 'fa-house', label: 'Home' },
  { path: '/notes', icon: 'fa-book', label: 'Notes' },
  { path: '/chats', icon: 'fa-comments', label: 'Chat' },
  { path: '/bookmarks', icon: 'fa-bookmark', label: 'Saved' },
];

export default function BottomNav() {
  const { pathname } = useLocation();

  return (
    <nav className="bottom-nav d-md-none">
      {tabs.map((tab) => (
        <Link
          key={tab.path}
          to={tab.path}
          className={`bottom-nav-item ${pathname === tab.path ? 'active' : ''}`}
        >
          <i className={`fa-solid ${tab.icon}`} />
          <small>{tab.label}</small>
        </Link>
      ))}
    </nav>
  );
}
