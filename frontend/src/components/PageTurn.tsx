import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PageTurnProps {
  children: React.ReactNode;
  pageKey: number;
  direction: number; // 1 for next, -1 for previous
  animationIntensity: 'none' | 'subtle' | 'full';
}

export const PageTurn: React.FC<PageTurnProps> = ({
  children,
  pageKey,
  direction,
  animationIntensity
}) => {
  // If user disabled animations or prefers reduced motion
  if (animationIntensity === 'none') {
    return <div className="w-full h-full">{children}</div>;
  }

  const isFull = animationIntensity === 'full';

  // Realistic notebook page flip motion variants
  const pageVariants: any = {
    enter: (dir: number) => ({
      rotateY: isFull ? (dir > 0 ? 85 : -85) : (dir > 0 ? 12 : -12),
      x: dir > 0 ? '8%' : '-8%',
      opacity: 0,
      scale: isFull ? 0.95 : 0.98,
    }),
    center: {
      rotateY: 0,
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        x: { type: 'spring', stiffness: 260, damping: 28 },
        rotateY: { duration: 0.55, ease: [0.4, 0, 0.2, 1] },
        opacity: { duration: 0.35 },
        scale: { duration: 0.45 }
      }
    },
    exit: (dir: number) => ({
      rotateY: isFull ? (dir > 0 ? -85 : 85) : (dir > 0 ? -12 : 12),
      x: dir > 0 ? '-8%' : '8%',
      opacity: 0,
      scale: isFull ? 0.95 : 0.98,
      transition: {
        x: { duration: 0.4, ease: 'easeIn' },
        rotateY: { duration: 0.5, ease: [0.4, 0, 1, 1] },
        opacity: { duration: 0.25 },
        scale: { duration: 0.35 }
      }
    })
  };

  return (
    <div 
      className="w-full h-full"
      style={{ perspective: isFull ? '1000px' : 'none' }}
    >
      <AnimatePresence initial={false} custom={direction} mode="wait">
        <motion.div
          key={pageKey}
          custom={direction}
          variants={pageVariants}
          initial="enter"
          animate="center"
          exit="exit"
          style={{ transformOrigin: direction > 0 ? 'left center' : 'right center' }}
          className="w-full h-full"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
