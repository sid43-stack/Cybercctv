/**
 * Table — enterprise data grid primitives.
 *
 * Composed from sub-components for flexibility:
 *   <Table>      — scrollable wrapper
 *   <TableHead>  — sticky header section
 *   <TableBody>  — body section
 *   <TableRow>   — row with hover state
 *   <TableTh>    — header cell (sortable optional)
 *   <TableTd>    — data cell
 *
 * Information density targets enterprise dashboards — compact but legible.
 */
import React from 'react';
import { cn } from '@/lib/utils';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';

// ─── Table wrapper (horizontal scroll) ───────────────────────────────────────

export const Table = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div ref={ref} className={cn('w-full overflow-x-auto', className)} {...props}>
    <table className="w-full border-collapse text-left">{children}</table>
  </div>
));
Table.displayName = 'Table';

// ─── Head ─────────────────────────────────────────────────────────────────────

export const TableHead = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, children, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn('border-b border-soc-border', className)}
    {...props}
  >
    {children}
  </thead>
));
TableHead.displayName = 'TableHead';

// ─── Body ─────────────────────────────────────────────────────────────────────

export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, children, ...props }, ref) => (
  <tbody ref={ref} className={cn('divide-y divide-soc-border/50', className)} {...props}>
    {children}
  </tbody>
));
TableBody.displayName = 'TableBody';

// ─── Row ──────────────────────────────────────────────────────────────────────

interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  clickable?: boolean;
}

export const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ clickable = false, className, children, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn(
        'transition-colors duration-200 ease-default',
        clickable && 'cursor-pointer hover:bg-soc-border/20',
        className
      )}
      {...props}
    >
      {children}
    </tr>
  )
);
TableRow.displayName = 'TableRow';

// ─── Header cell (Th) ─────────────────────────────────────────────────────────

type SortDirection = 'asc' | 'desc' | 'none';

interface TableThProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  sortable?: boolean;
  sortDirection?: SortDirection;
  onSort?: () => void;
}

export const TableTh = React.forwardRef<HTMLTableCellElement, TableThProps>(
  ({ sortable, sortDirection = 'none', onSort, className, children, ...props }, ref) => {
    const SortIcon =
      sortDirection === 'asc'
        ? ChevronUp
        : sortDirection === 'desc'
        ? ChevronDown
        : ChevronsUpDown;

    return (
      <th
        ref={ref}
        className={cn(
          'px-4 py-3 text-caption font-semibold text-soc-muted uppercase tracking-wider',
          'whitespace-nowrap select-none',
          sortable && 'cursor-pointer hover:text-white transition-colors duration-200',
          className
        )}
        onClick={sortable ? onSort : undefined}
        aria-sort={
          sortDirection === 'asc'
            ? 'ascending'
            : sortDirection === 'desc'
            ? 'descending'
            : undefined
        }
        {...props}
      >
        <span className="inline-flex items-center gap-1.5">
          {children}
          {sortable && (
            <SortIcon size={12} aria-hidden="true" className="flex-shrink-0" />
          )}
        </span>
      </th>
    );
  }
);
TableTh.displayName = 'TableTh';

// ─── Data cell (Td) ───────────────────────────────────────────────────────────

export const TableTd = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, children, ...props }, ref) => (
  <td
    ref={ref}
    className={cn('px-4 py-4 text-body text-white align-middle', className)}
    {...props}
  >
    {children}
  </td>
));
TableTd.displayName = 'TableTd';

// ─── Table footer (pagination row) ───────────────────────────────────────────

export const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, children, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn('border-t border-soc-border', className)}
    {...props}
  >
    {children}
  </tfoot>
));
TableFooter.displayName = 'TableFooter';
