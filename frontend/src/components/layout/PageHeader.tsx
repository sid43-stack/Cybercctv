/**
 * PageHeader — top-of-page section title block.
 *
 * Renders:
 *   - H2 page title
 *   - Optional subtitle / description
 *   - Optional right-side action slot (e.g. buttons)
 *   - Optional breadcrumb trail
 */
import React from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Breadcrumb {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  breadcrumbs?: Breadcrumb[];
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  action,
  breadcrumbs,
  className,
}) => (
  <div className={cn('mb-8', className)}>
    {/* Breadcrumb trail */}
    {breadcrumbs && breadcrumbs.length > 0 && (
      <nav aria-label="Breadcrumb" className="mb-3">
        <ol className="flex items-center gap-1.5" role="list">
          {breadcrumbs.map((crumb, idx) => (
            <li key={idx} className="flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight
                  size={12}
                  className="text-soc-subtle"
                  aria-hidden="true"
                />
              )}
              {crumb.href ? (
                <a
                  href={crumb.href}
                  className="text-xs text-soc-muted hover:text-white transition-colors duration-200"
                >
                  {crumb.label}
                </a>
              ) : (
                <span
                  className="text-xs text-soc-subtle"
                  aria-current={idx === breadcrumbs.length - 1 ? 'page' : undefined}
                >
                  {crumb.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    )}

    {/* Title row */}
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h2 className="text-h2 text-white font-semibold leading-tight">{title}</h2>
        {description && (
          <p className="text-body text-soc-muted mt-1.5">{description}</p>
        )}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  </div>
);
