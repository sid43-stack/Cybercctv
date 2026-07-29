/**
 * SearchBar — enhanced search input with keyboard shortcut hint.
 * Supports clear button and optional loading state.
 */
import React, { useRef, useEffect } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  loading?: boolean;
  autoFocus?: boolean;
  className?: string;
  id?: string;
  onClear?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search…',
  loading = false,
  autoFocus = false,
  className,
  id = 'search-bar',
  onClear,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  return (
    <div className={cn('relative', className)}>
      {/* Left icon */}
      <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">
        {loading ? (
          <Loader2 size={16} className="text-soc-muted animate-spin" />
        ) : (
          <Search size={16} className="text-soc-muted" />
        )}
      </div>

      <input
        ref={inputRef}
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(
          'w-full bg-soc-surface text-white text-body',
          'border border-soc-border rounded-lg',
          'pl-10 py-2.5 h-10',
          value ? 'pr-9' : 'pr-4',
          'placeholder:text-soc-subtle',
          'outline-none transition-colors duration-200 ease-default',
          'focus:border-soc-primary focus:ring-2 focus:ring-soc-primary/20'
        )}
      />

      {/* Clear button */}
      {value && (
        <button
          type="button"
          onClick={() => { onChange(''); onClear?.(); inputRef.current?.focus(); }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-soc-muted hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-soc-primary/50 rounded"
          aria-label="Clear search"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
