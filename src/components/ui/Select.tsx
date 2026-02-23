import * as React from 'react'

import { cn } from '@/lib/cn'

interface SelectOption {
  value: string
  label: string
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: SelectOption[]
}

export function Select({ label, id, options, className, ...props }: SelectProps) {
  const selectId = id ?? React.useId()
  return (
    <label htmlFor={selectId} className="flex flex-col gap-1.5 text-sm text-muted-foreground">
      {label ? <span className="text-xs uppercase tracking-[0.1em]">{label}</span> : null}
      <select
        id={selectId}
        className={cn(
          'h-10 rounded-md border border-border bg-panel/70 px-3 text-sm text-foreground',
          'transition-colors duration-200 focus-visible:border-primary',
          className
        )}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
