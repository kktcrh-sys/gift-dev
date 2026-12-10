import {
  Briefcase,
  Cake,
  Cookie,
  Flame,
  Flower2,
  Gift,
  Heart,
  House,
  Leaf,
  PartyPopper,
} from 'lucide-react'
import React from 'react'

import { cn } from '@/utilities/ui'

// Full class names so Tailwind can see them. Warm colours, rotated by position.
const palettes = [
  'from-[#ffe7b8] via-[#ffd08a] to-[#f2a93b]',
  'from-[#ffd9cc] via-[#f4a58c] to-[#c8452c]',
  'from-[#fff0d0] via-[#ffd9a8] to-[#f6b78d]',
  'from-[#fde3d6] via-[#f7c5b0] to-[#e58d7a]',
]

const iconNode = (name: string, className: string): React.ReactNode => {
  const n = name.toLowerCase()
  const props = { className, strokeWidth: 1.5 }
  if (/diwali|festiv|diya|lamp/.test(n)) return <Flame {...props} />
  if (/wedding|favour|marriage|bridal|trousseau/.test(n)) return <Heart {...props} />
  if (/anniversar|corporate|office|desk|work|team|client/.test(n)) return <Briefcase {...props} />
  if (/birthday|baby|cake/.test(n)) return <Cake {...props} />
  if (/home|house|decor|décor/.test(n)) return <House {...props} />
  if (/wellness|spa|self|care|herbal|tea/.test(n)) return <Leaf {...props} />
  if (/dry fruit|sweet|mithai|chocolate|snack/.test(n)) return <Cookie {...props} />
  if (/rakhi|raksha|holi|new year|event|party/.test(n)) return <PartyPopper {...props} />
  if (/flower|floral|bloom/.test(n)) return <Flower2 {...props} />
  return <Gift {...props} />
}

/**
 * A friendly stand-in for a missing photo: a warm gradient with a soft pattern and an icon that
 * suits the name. Fills its parent, so the parent needs `relative` and a size.
 */
export const TileArt: React.FC<{
  name?: string
  index?: number
  className?: string
  iconClassName?: string
}> = ({ name = '', index = 0, className, iconClassName }) => {
  return (
    <span
      aria-hidden
      className={cn(
        'absolute inset-0 flex items-center justify-center overflow-hidden bg-linear-to-br',
        palettes[index % palettes.length],
        className,
      )}
    >
      <span
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 25%, rgb(255 255 255 / 55%) 0 2px, transparent 3px), radial-gradient(circle at 75% 70%, rgb(255 255 255 / 45%) 0 2px, transparent 3px)',
          backgroundSize: '38px 38px, 52px 52px',
        }}
      />
      <span className="relative flex size-[34%] min-h-12 min-w-12 max-w-28 items-center justify-center rounded-full bg-white/55 shadow-sm backdrop-blur-[1px]">
        {iconNode(name, cn('size-1/2 text-cocoa/70', iconClassName))}
      </span>
    </span>
  )
}
