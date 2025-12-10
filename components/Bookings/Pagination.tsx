'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';

interface PaginationProps {
  current: number;
  total: number;
  onChange: (page: number) => void;
}

type PageItem = number | 'ellipsis';

const buildPages = (current: number, total: number, siblingCount: number): PageItem[] => {
  const pages: PageItem[] = [];
  const firstPage = 1;
  const lastPage = total;
  const start = Math.max(firstPage, current - siblingCount);
  const end = Math.min(lastPage, current + siblingCount);

  pages.push(firstPage);

  if (start > firstPage + 1) {
    pages.push('ellipsis');
  }

  for (let page = start; page <= end; page++) {
    if (page !== firstPage && page !== lastPage) {
      pages.push(page);
    }
  }

  if (end < lastPage - 1) {
    pages.push('ellipsis');
  }

  if (lastPage !== firstPage) {
    pages.push(lastPage);
  }

  return Array.from(new Set(pages));
};

export function Pagination({ current, total, onChange }: PaginationProps) {
  const t = useTranslations('bookings.pagination');
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.matchMedia('(max-width: 640px)').matches : false));

  useEffect(() => {
    const media = window.matchMedia('(max-width: 640px)');
    const handler = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  const siblingCount = isMobile ? 0 : 1;
  const pages = useMemo(() => buildPages(current, total, siblingCount), [current, total, siblingCount]);

  if (total <= 1) return null;

  const goToPage = (page: number) => {
    if (page === current || page < 1 || page > total) return;
    onChange(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const buttonClass = (active = false) =>
    cn(
      'inline-flex items-center justify-center rounded-md border px-3 py-2 text-sm font-medium transition-colors',
      'border-border bg-background text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
      active && 'border-primary bg-primary text-primary-foreground hover:bg-primary/90',
    );

  return (
    <div className="text-foreground flex justify-center text-base leading-relaxed">
      <nav
        className="border-border bg-card/60 flex items-center gap-2 rounded-lg border px-2 py-3 shadow-sm backdrop-blur"
        aria-label={t('aria.pagination')}
      >
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => goToPage(1)}
          disabled={current === 1}
          aria-label={t('aria.first')}
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => goToPage(current - 1)}
          disabled={current === 1}
          aria-label={t('aria.previous')}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <ul className="flex items-center gap-2">
          {pages.map((page, idx) =>
            page === 'ellipsis' ? (
              <li key={`ellipsis-${idx}`} className="text-muted-foreground px-1 text-sm">
                …
              </li>
            ) : (
              <li key={page}>
                <button
                  type="button"
                  onClick={() => goToPage(page)}
                  className={buttonClass(page === current)}
                  aria-current={page === current ? 'page' : undefined}
                >
                  {page}
                </button>
              </li>
            ),
          )}
        </ul>

        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => goToPage(current + 1)}
          disabled={current === total}
          aria-label={t('aria.next')}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => goToPage(total)}
          disabled={current === total}
          aria-label={t('aria.last')}
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </nav>
    </div>
  );
}
