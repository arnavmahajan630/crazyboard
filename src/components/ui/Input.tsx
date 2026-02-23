import * as React from 'react'

import { cn } from '@/lib/cn'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, id, className, error, ...props }: InputProps) {
  const inputId = id ?? React.useId()
  const errorId = `${inputId}-error`

  return (
    <label htmlFor={inputId} className="flex w-full flex-col gap-1.5 text-sm text-muted-foreground">
      {label ? <span className="text-xs uppercase tracking-[0.1em]">{label}</span> : null}
      <input
        id={inputId}
        className={cn(
          'h-10 rounded-md border border-border bg-panel/70 px-3 text-sm text-foreground placeholder:text-muted-foreground/70',
          'transition-colors duration-200 focus-visible:border-primary',
          error && 'border-danger',
          className
        )}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error ? (
        <span id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </span>
      ) : null}
    </label>
  )
}
