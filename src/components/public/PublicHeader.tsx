import { Link } from 'react-router-dom';
import { MoonIcon, ShoppingBagIcon, SunIcon } from '../ui/Icons';
import { useTheme } from '../../lib/hooks/useTheme';

const signupEnabled = import.meta.env.VITE_PUBLIC_SIGNUP_ENABLED === 'true';

export function PublicHeader({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const actionLabel = signupEnabled ? 'Get started' : 'Sign in';

  return (
    <header className="sticky top-0 z-20 border-b border-[color:var(--color-border)] bg-[color:var(--color-canvas)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Everybuy home">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color:var(--color-accent)] text-[color:var(--color-on-accent)]">
            <ShoppingBagIcon size={18} />
          </span>
          <span className="text-lg font-bold tracking-tight text-[color:var(--color-ink)]">
            Everybuy
          </span>
        </Link>
        {!compact && (
          <nav
            className="hidden items-center gap-7 text-sm font-medium text-[color:var(--color-muted)] md:flex"
            aria-label="Primary navigation"
          >
            <a href="#features" className="transition-colors hover:text-[color:var(--color-ink)]">
              Features
            </a>
            <Link to="/docs" className="transition-colors hover:text-[color:var(--color-ink)]">
              Docs
            </Link>
          </nav>
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--color-border)] text-[color:var(--color-muted)] hover:bg-[color:var(--color-subtle)] hover:text-[color:var(--color-ink)]"
            aria-label={`Use ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </button>
          <Link
            to="/signin"
            className="hidden px-2 py-2 text-sm font-semibold text-[color:var(--color-ink)] sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            to={signupEnabled ? '/signup' : '/signin'}
            className="inline-flex min-h-10 items-center rounded-full bg-[color:var(--color-accent)] px-4 text-sm font-semibold text-[color:var(--color-on-accent)] shadow-sm hover:bg-[color:var(--color-accent-hover)]"
          >
            {actionLabel}
          </Link>
        </div>
      </div>
    </header>
  );
}
