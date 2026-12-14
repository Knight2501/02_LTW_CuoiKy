import { useTheme } from '../../context/ThemeContext.jsx';
import { SunIcon, MoonIcon } from '../icons/BepNhaIcons.jsx';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={(e) => toggleTheme(e)}
      aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
      title={isDark ? 'Giao diện sáng' : 'Giao diện tối'}
      className="liquid-glass-pill group inline-flex h-10 w-10 items-center justify-center rounded-full active:scale-90"
    >
      <span
        key={theme}
        className="animate-theme-pop inline-flex transition-transform duration-300 ease-spring group-hover:rotate-12 group-hover:scale-110"
      >
        {isDark ? <SunIcon size={24} /> : <MoonIcon size={22} />}
      </span>
    </button>
  );
};

export default ThemeToggle;
