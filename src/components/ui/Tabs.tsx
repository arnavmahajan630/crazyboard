import { cn } from '@/lib/cn'

interface TabsProps<T extends string> {
  value: T
  options: Array<{ value: T; label: string }>
  onValueChange: (value: T) => void
  ariaLabel: string
  className?: string
}

export function Tabs<T extends string>({ value, options, onValueChange, ariaLabel, className }: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('inline-flex rounded-md border border-border bg-muted/40 p-1', className)}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={cn(
              'rounded-sm px-3 py-1.5 text-sm transition-all duration-200',
              active ? 'bg-panel text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            )}
            onClick={() => onValueChange(option.value)}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
