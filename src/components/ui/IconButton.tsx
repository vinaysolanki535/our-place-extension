import { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@lib/cn';
import { SPRING_BOUNCY } from '@constants/motion';

type IconButtonProps = HTMLMotionProps<'button'>;

/**
 * Round, tactile button with a springy press/hover. The default styling is a
 * subtle glass chip; pass `className` to override.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, children, ...props }, ref) => (
    <motion.button
      ref={ref}
      type="button"
      whileTap={{ scale: 0.86 }}
      whileHover={{ scale: 1.08 }}
      transition={SPRING_BOUNCY}
      className={cn(
        'grid place-items-center rounded-full text-white/80',
        'transition-colors hover:bg-white/10 hover:text-white',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40',
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  ),
);
IconButton.displayName = 'IconButton';
