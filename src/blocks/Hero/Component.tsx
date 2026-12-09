import React from 'react'

import type { HeroBlock as HeroBlockProps } from '@/payload-types'

import { RenderHero } from '@/heros/RenderHero'

export const HeroBlock: React.FC<HeroBlockProps> = (props) => <RenderHero {...props} />
