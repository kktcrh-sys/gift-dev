import { cva } from 'class-variance-authority'

// Kept out of button.tsx ('use client') so server components can build link styles with it.
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-label text-sm font-bold tracking-[0.01em] transition-colors duration-300 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-ring focus-visible:outline-2 focus-visible:outline-offset-2",
  {
    variants: {
      variant: {
        default: 'border border-primary bg-primary text-ivory shadow-sm hover:border-cocoa hover:bg-cocoa',
        destructive:
          'border border-destructive bg-destructive text-white shadow-xs hover:bg-destructive/90',
        outline:
          'border-2 border-primary/40 bg-transparent text-primary hover:border-primary hover:bg-primary hover:text-ivory',
        secondary: 'border border-marigold/40 bg-secondary text-secondary-foreground hover:bg-accent',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        clear: '',
        default: 'h-11 px-6 py-2 has-[>svg]:px-4',
        sm: 'h-9 px-4 has-[>svg]:px-3',
        lg: 'h-12 px-8 has-[>svg]:px-5',
        icon: 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)
