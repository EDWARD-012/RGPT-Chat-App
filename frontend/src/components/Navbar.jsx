import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import SidebarToggle from './SidebarToggle';
import BrandMark, { Wordmark } from './BrandMark';

export default function Navbar({ isSidebarOpen, setIsSidebarOpen }) {
  // index.html applies the saved theme before React loads, so read it back here.
  const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains('dark'));

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  return (
    <header className="flex items-center justify-between gap-3 px-3 py-2.5">
      <div className="flex items-center gap-2">
        <SidebarToggle isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
        {!isSidebarOpen && (
          <span className="flex items-center gap-2">
            <BrandMark size={26} />
            <Wordmark className="text-base" />
          </span>
        )}
      </div>
      <button
        onClick={toggleTheme}
        className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-paper-2 hover:text-ink dark:hover:bg-ink-3 dark:hover:text-paper"
        aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
        title={darkMode ? 'Light theme' : 'Dark theme'}
      >
        {darkMode ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
      </button>
    </header>
  );
}
