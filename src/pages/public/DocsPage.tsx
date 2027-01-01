import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MenuIcon, SearchIcon, XIcon } from '../../components/ui/Icons';
import { PublicHeader } from '../../components/public/PublicHeader';
import { docGuides, firstDocGuide } from '../../content/docs';

function DocsMeta() {
  useEffect(() => {
    document.title = 'Everybuy docs';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute(
      'content',
      'Simple Everybuy guides for products, stock, sales, customers, expenses and team settings.',
    );
  }, []);
  return null;
}

export function DocsPage() {
  const { slug } = useParams();
  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const guide = docGuides.find((item) => item.slug === slug) ?? firstDocGuide;
  const filteredGuides = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return docGuides;
    return docGuides.filter((item) =>
      `${item.title} ${item.summary}`.toLowerCase().includes(normalized),
    );
  }, [query]);

  useEffect(() => setDrawerOpen(false), [slug]);

  return (
    <div className="min-h-dvh bg-[color:var(--color-canvas)] text-[color:var(--color-ink)]">
      <DocsMeta />
      <PublicHeader compact />
      <div className="mx-auto flex max-w-6xl gap-8 px-5 py-8 lg:px-8 lg:py-12">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="fixed bottom-5 right-5 z-10 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[color:var(--color-accent)] text-[color:var(--color-on-accent)] shadow-lg lg:hidden"
          aria-label="Open documentation menu"
        >
          <MenuIcon size={20} />
        </button>
        {drawerOpen && (
          <button
            type="button"
            className="fixed inset-0 z-20 bg-black/40 lg:hidden"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close documentation menu"
          />
        )}
        <aside
          className={`fixed inset-y-0 left-0 z-30 w-80 max-w-[90vw] transform border-r border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5 shadow-xl transition-transform lg:sticky lg:top-28 lg:z-0 lg:block lg:h-[calc(100dvh-9rem)] lg:w-64 lg:shrink-0 lg:transform-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none ${drawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
          aria-label="Documentation navigation"
        >
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <p className="font-semibold">Guides</p>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-lg p-2"
              aria-label="Close menu"
            >
              <XIcon size={18} />
            </button>
          </div>
          <label className="relative block">
            <span className="sr-only">Search guides</span>
            <SearchIcon
              size={16}
              className="absolute left-3 top-3 text-[color:var(--color-muted)]"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search guides"
              className="h-10 w-full rounded-xl border border-[color:var(--color-border)] bg-[color:var(--color-surface)] pl-9 pr-3 text-sm outline-none focus:border-[color:var(--color-accent)]"
            />
          </label>
          <nav className="mt-5 space-y-1" aria-label="Guides">
            {filteredGuides.map((item) => (
              <Link
                key={item.slug}
                to={`/docs/${item.slug}`}
                className={`block rounded-xl px-3 py-2.5 text-sm ${item.slug === guide.slug ? 'bg-[color:var(--color-accent-soft)] font-semibold text-[color:var(--color-accent-ink)]' : 'text-[color:var(--color-muted)] hover:bg-[color:var(--color-subtle)] hover:text-[color:var(--color-ink)]'}`}
              >
                {item.title}
              </Link>
            ))}
            {filteredGuides.length === 0 && (
              <p className="px-3 py-2 text-sm text-[color:var(--color-muted)]">No guides found.</p>
            )}
          </nav>
        </aside>
        <main className="min-w-0 max-w-3xl flex-1">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[color:var(--color-accent-ink)]">
            Everybuy documentation
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">{guide.title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[color:var(--color-muted)]">
            {guide.summary}
          </p>
          <div className="mt-10 space-y-10">
            {guide.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-xl font-bold tracking-tight">{section.heading}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-3 leading-7 text-[color:var(--color-muted)]">
                    {paragraph}
                  </p>
                ))}
                {section.steps && (
                  <ol className="mt-4 space-y-3">
                    {section.steps.map((step, index) => (
                      <li
                        key={step}
                        className="flex gap-3 leading-7 text-[color:var(--color-muted)]"
                      >
                        <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[color:var(--color-accent-soft)] text-xs font-bold text-[color:var(--color-accent-ink)]">
                          {index + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            ))}
          </div>
          <div className="mt-14 flex flex-wrap gap-3 border-t border-[color:var(--color-border)] pt-6">
            <Link to="/" className="text-sm font-semibold text-[color:var(--color-accent-ink)]">
              ← Back to Everybuy
            </Link>
            <Link
              to="/signin"
              className="text-sm font-semibold text-[color:var(--color-accent-ink)]"
            >
              Open the app →
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
