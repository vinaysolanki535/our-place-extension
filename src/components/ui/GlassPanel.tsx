import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@lib/cn';

/**
 * The core glassmorphism surface: translucent fill, soft border, deep blur and
 * a long, low shadow. Reused by every elevated element in the side panel.
 */
export const GlassPanel = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'rounded-[28px] border border-white/10 bg-white/[0.06]',
      'shadow-[0_18px_50px_-20px_rgba(0,0,0,0.7)] backdrop-blur-2xl',
      'ring-1 ring-inset ring-white/5',
      className,
    )}
    {...props}
  />
));
GlassPanel.displayName = 'GlassPanel';
