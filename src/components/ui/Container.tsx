import * as React from 'react'

import { cn } from '@/lib/cn'

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'lg' | 'xl' | '2xl' | 'full'
}

const sizes: Record<NonNullable<ContainerProps['size']>, string> = {
  lg: 'max-w-screen-lg',
  xl: 'max-w-screen-xl',
  '2xl': 'max-w-screen-2xl',
  full: 'max-w-full'
}

export function Container({ className, size = '2xl', ...props }: ContainerProps) {
  return <div className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', sizes[size], className)} {...props} />
}
