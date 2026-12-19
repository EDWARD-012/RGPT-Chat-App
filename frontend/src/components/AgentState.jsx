// Adapted from "Agent state" by Cojeev (000h), MIT licence: https://cojeev.com/ui/docs/agent-state/
// The original ships its own token set and motion settings. Here it is cut down to the four states
// RGPT shows, coloured with the app's haldi palette, and it uses framer-motion that the app already has.
import { useEffect, useId, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

const MotionPath = motion.path;
const MotionG = motion.g;

// Every contour has the same cubic topology, so framer-motion can morph one into another.
const silhouettes = {
  idle: 'M90 24C116 17 151 32 153 60C157 84 139 96 124 116C111 135 81 141 59 126C34 113 22 85 32 61C43 36 65 31 90 24Z',
  thinking: 'M90 18C120 27 132 19 148 51C163 78 141 92 135 116C127 146 94 137 68 129C40 123 18 98 30 70C40 48 66 7 90 18Z',
  working: 'M90 17C114 11 156 41 151 65C146 85 165 110 134 123C106 140 85 121 61 131C34 140 17 94 30 71C44 47 68 25 90 17Z',
  error: 'M90 30C113 7 131 35 147 54C167 77 135 93 139 117C142 142 105 128 83 132C55 139 18 117 28 89C37 65 60 40 90 30Z',
};

// [base, highlight, shadow]
const palettes = {
  idle: ['#ffc233', '#fff0c2', '#e9a400'],
  thinking: ['#ffc233', '#ffe7a3', '#ff8a1f'],
  working: ['#ffa51f', '#ffd873', '#ff5a1f'],
  error: ['#ff7a45', '#ffd2bd', '#d9381e'],
};

const INK = '#111111';
const CREAM = '#f6efe2';
const sizes = { sm: 44, md: 72, lg: 168 };

function Face({ status }) {
  return (
    <g stroke={INK} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
      {status === 'error' ? (
        <>
          <path d="M90 66v16" />
          <path d="M90 91h.01" />
        </>
      ) : (
        <>
          <path d="M77 77v5M101 77v5" />
          <path d={status === 'idle' ? 'M84 91q6 4 12 0' : 'M85 91h10'} />
        </>
      )}
    </g>
  );
}

export default function AgentState({ status = 'idle', size = 'md', className = '' }) {
  const id = useId().replace(/:/g, '');
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '40px' });
  const reduced = useReducedMotion();
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const update = () => setTabVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  const [base, light, deep] = palettes[status];
  const contour = silhouettes[status];
  const alternate = silhouettes[status === 'thinking' ? 'working' : 'thinking'];
  const active = !reduced && inView && tabVisible && (status === 'thinking' || status === 'working');
  const pathAnimation = active ? { d: [contour, alternate, contour] } : { d: contour };
  const pathTransition = active
    ? { duration: status === 'working' ? 5 : 7, repeat: Infinity, ease: 'easeInOut' }
    : { duration: reduced ? 0 : 0.35 };
  const width = sizes[size];

  return (
    <div ref={ref} className={`shrink-0 ${className}`} style={{ width }} data-status={status}>
      <svg viewBox="0 0 180 160" fill="none" width={width} aria-hidden="true" focusable="false" className="block overflow-visible">
        <defs>
          <radialGradient id={`${id}-body`} cx=".3" cy=".2" r=".85">
            <stop stopColor={light} />
            <stop offset=".5" stopColor={base} />
            <stop offset="1" stopColor={deep} />
          </radialGradient>
          <radialGradient id={`${id}-fold`} cx=".65" cy=".22" r=".8">
            <stop stopColor={CREAM} stopOpacity=".84" />
            <stop offset=".4" stopColor={light} stopOpacity=".7" />
            <stop offset="1" stopColor={deep} stopOpacity=".2" />
          </radialGradient>
          <linearGradient id={`${id}-rim`} x1="30" y1="30" x2="138" y2="134" gradientUnits="userSpaceOnUse">
            <stop stopColor={CREAM} stopOpacity=".92" />
            <stop offset=".48" stopColor={light} stopOpacity=".2" />
            <stop offset="1" stopColor={deep} stopOpacity=".8" />
          </linearGradient>
          <clipPath id={`${id}-clip`}>
            <MotionPath initial={false} d={contour} animate={pathAnimation} transition={pathTransition} />
          </clipPath>
        </defs>
        <ellipse cx="92" cy="139" rx="43" ry="5" fill={deep} opacity=".14" />
        <MotionPath initial={false} d={contour} animate={pathAnimation} transition={pathTransition} fill={`url(#${id}-body)`} />
        <g clipPath={`url(#${id}-clip)`}>
          <MotionG
            initial={false}
            animate={active ? { rotate: [0, 12, -6, 0], x: [0, 5, -3, 0] } : { rotate: 0, x: 0 }}
            transition={active ? { duration: 10, repeat: Infinity, ease: 'easeInOut' } : { duration: reduced ? 0 : 0.35 }}
            style={{ transformOrigin: '90px 80px' }}
          >
            <path d="M15 61C51 32 81 110 128 89C165 72 142 24 105 14C163 7 181 113 125 142C74 168 20 125 15 61Z" fill={`url(#${id}-fold)`} />
            <path d="M26 48C64 18 59 134 119 110C147 99 132 71 155 47" stroke={`url(#${id}-rim)`} strokeWidth="1.2" />
            <path d="M30 44C69 19 58 139 125 111C151 99 136 69 159 43" stroke={`url(#${id}-rim)`} strokeWidth=".65" opacity=".75" />
            <path d="M24 92C47 78 93 148 139 118" stroke={deep} strokeOpacity=".25" strokeWidth="14" />
          </MotionG>
        </g>
        <MotionPath initial={false} d={contour} animate={pathAnimation} transition={pathTransition} stroke={`url(#${id}-rim)`} strokeWidth="1.2" />
        <Face status={status} />
      </svg>
    </div>
  );
}
