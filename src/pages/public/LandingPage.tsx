import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/auth/auth-context';
import {
  ClipboardCheckIcon,
  HistoryIcon,
  PackageIcon,
  ShoppingBagIcon,
  UsersIcon,
  WalletIcon,
} from '../../components/ui/Icons';
import { PublicHeader } from '../../components/public/PublicHeader';

const signupEnabled = import.meta.env.VITE_PUBLIC_SIGNUP_ENABLED === 'true';

const features = [
  {
    title: 'Inventory & stock',
    text: 'Know what is on the shelf, receive new stock and correct changes with a clear movement history.',
    icon: PackageIcon,
  },
  {
    title: 'Sales & receipts',
    text: 'Record walk-in or customer sales, choose payment details and keep every sale in one place.',
    icon: ShoppingBagIcon,
  },
  {
    title: 'Customers & repayments',
    text: 'Keep customer records, follow balances and record repayments without losing the story.',
    icon: UsersIcon,
  },
  {
    title: 'Expenses & reports',
    text: 'Track everyday expenses and use the overview to understand sales, debt, quantities and stock.',
    icon: WalletIcon,
  },
  {
    title: 'Activity log',
    text: 'Review important business changes when you need to know what happened and when.',
    icon: HistoryIcon,
  },
  {
    title: 'Web today, Android ready',
    text: 'Work from the browser now. Official Android download information will be published here when confirmed.',
    icon: ClipboardCheckIcon,
  },
];

function MetaDescription() {
  useEffect(() => {
    document.title = 'Everybuy — run your business clearly';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute(
      'content',
      'Everybuy helps businesses manage products, stock, sales, customers, expenses and reports in one place.',
    );
  }, []);
  return null;
}

export function LandingPage() {
  const { status } = useAuth();
  const signedIn = status === 'authenticated';
  const primaryPath = signedIn ? '/inventory' : signupEnabled ? '/signup' : '/signin';
  const primaryLabel = signedIn
    ? 'Open app'
    : signupEnabled
      ? 'Get started'
      : 'Sign in to Everybuy';

  return (
    <div className="min-h-dvh bg-[color:var(--color-canvas)] text-[color:var(--color-ink)]">
      <MetaDescription />
      <PublicHeader />
      <main>
        <section className="relative overflow-hidden px-5 pb-20 pt-16 sm:pb-28 sm:pt-24 lg:px-8 lg:pt-32">
          <div
            className="pointer-events-none absolute left-1/2 top-0 -z-0 h-96 w-96 -translate-x-1/2 rounded-full bg-[color:var(--color-accent-soft)] opacity-70 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10 mx-auto max-w-4xl text-center">
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-[color:var(--color-accent-ink)]">
              Business management, made practical
            </p>
            <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              Run your business with a clearer view of every day.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-[color:var(--color-muted)] sm:text-lg">
              Everybuy brings products, stock, sales, customers, expenses and reports together
              across web and Android, so your business can work the way it already works.
            </p>
            <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <Link
                to={primaryPath}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[color:var(--color-accent)] px-6 text-sm font-semibold text-[color:var(--color-on-accent)] shadow-lg shadow-[color:var(--color-accent)]/15 hover:bg-[color:var(--color-accent-hover)]"
              >
                {primaryLabel}
              </Link>
              <Link
                to="/signin"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-[color:var(--color-border)] px-6 text-sm font-semibold text-[color:var(--color-ink)] hover:bg-[color:var(--color-subtle)]"
              >
                Sign in
              </Link>
              <Link
                to="/docs"
                className="inline-flex min-h-12 items-center justify-center rounded-full px-5 text-sm font-semibold text-[color:var(--color-accent-ink)] hover:bg-[color:var(--color-accent-soft)]"
              >
                Read the docs →
              </Link>
            </div>
          </div>
          <div
            className="relative z-10 mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
            aria-label="Everybuy workspace areas"
          >
            {['Products', 'Stock', 'Sales', 'Customers'].map((label, index) => (
              <div
                key={label}
                className={`rounded-2xl border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-4 shadow-sm ${index === 0 ? 'sm:-translate-y-3' : index === 3 ? 'sm:translate-y-3' : ''}`}
              >
                <div className="mb-7 h-2 w-12 rounded-full bg-[color:var(--color-accent-soft)]" />
                <p className="text-sm font-semibold">{label}</p>
                <p className="mt-1 text-xs text-[color:var(--color-muted)]">In one workspace</p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="features"
          className="border-y border-[color:var(--color-border)] bg-[color:var(--color-surface)] px-5 py-20 sm:py-24 lg:px-8"
        >
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[color:var(--color-accent-ink)]">
                Everything in context
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                The work behind the counter, without the clutter.
              </h2>
              <p className="mt-4 leading-7 text-[color:var(--color-muted)]">
                Start with the parts of your business you need today, then build a more dependable
                record as you go.
              </p>
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ title, text, icon: Icon }) => (
                <article
                  key={title}
                  className="rounded-2xl border border-[color:var(--color-border)] bg-[color:var(--color-canvas)] p-6"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[color:var(--color-accent-soft)] text-[color:var(--color-accent-ink)]">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-5 font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[color:var(--color-muted)]">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-20 sm:py-24 lg:px-8">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[color:var(--color-accent-ink)]">
                How it works
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                A system that adapts to your business.
              </h2>
              <p className="mt-4 leading-7 text-[color:var(--color-muted)]">
                Everybuy gives you a dependable structure without asking you to rename the way you
                sell or count.
              </p>
            </div>
            <ol className="space-y-4">
              {[
                [
                  '01',
                  'Set up your business',
                  'Create your workspace and invite the people who help run it.',
                ],
                [
                  '02',
                  'Choose your own units and products',
                  'Use the product names, base units and pack sizes your shelves already use.',
                ],
                [
                  '03',
                  'Track the day as it happens',
                  'Receive stock, record sales, follow customers and review the picture in reports.',
                ],
              ].map(([number, title, text]) => (
                <li
                  key={number}
                  className="flex gap-5 rounded-2xl border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5"
                >
                  <span className="text-sm font-bold text-[color:var(--color-accent-ink)]">
                    {number}
                  </span>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-[color:var(--color-muted)]">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <footer className="border-t border-[color:var(--color-border)] px-5 py-10 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 text-sm text-[color:var(--color-muted)] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-[color:var(--color-ink)]">Everybuy</p>
            <p className="mt-1">A practical workspace for everyday business.</p>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer navigation">
            <Link to="/docs" className="hover:text-[color:var(--color-ink)]">
              Docs
            </Link>
            <Link to="/signin" className="hover:text-[color:var(--color-ink)]">
              Sign in
            </Link>
            <span title="Support contact to be published">Support: coming soon</span>
            <span title="Official Android link to be published">Android: coming soon</span>
            <span title="Legal pages to be published">Privacy & terms: coming soon</span>
          </nav>
        </div>
      </footer>
    </div>
  );
}
