import { Button, type ButtonProps } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

interface IconButtonProps extends Omit<ButtonProps, 'size'> {
  label: string
}

export function IconButton({ label, className, variant = 'outline', children, ...props }: IconButtonProps) {
  return (
    <Button
      aria-label={label}
      title={label}
      size="icon"
      variant={variant}
      className={cn('min-h-11 min-w-11 rounded-full', className)}
      {...props}
    >
      {children}
      <span className="sr-only">{label}</span>
    </Button>
  )
}
