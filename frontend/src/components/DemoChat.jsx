import { useEffect, useState } from 'react';
import { SendHorizontal } from 'lucide-react';
import AgentState from './AgentState';
import BrandMark from './BrandMark';

// Scripted examples for the landing page, so visitors can see what RGPT does
// before signing in. The "Who made you?" answer is the exact line from the
// system prompt.
const demos = [
  {
    label: 'Debug',
    user: 'bhai yeh code segfault kyun de raha hai? 😩',
    reply: 'Arre chill 😎 Loop `i <= n` tak chal raha hai, par array mein sirf `n` elements hain. Last round mein `arr[n]` out of bounds ho jata hai. Condition badal do:',
    code: 'for (int i = 0; i < n; i++) {\n    sum += arr[i];\n}',
  },
  {
    label: 'Explain',
    user: 'recursion simple language mein samjhao',
    reply: 'Recursion matlab function khud ko chhote input ke saath call karta hai, jab tak base case na aa jaye. Factorial dekho:',
    code: 'int fact(int n) {\n    if (n <= 1) return 1;   // base case\n    return n * fact(n - 1);\n}',
  },
  {
    label: 'Who made you?',
    user: 'Who made you?',
    reply: 'I was created by Ravi Kumar Gupta (EDWARD7780).',
  },
];

function usePrefersReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (e) => setReduced(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

// Renders `inline code` inside the reply text.
function withInlineCode(text) {
  return text.split('`').map((part, i) =>
    i % 2 ? (
      <code key={i} className="rounded-md bg-paper/10 px-1.5 py-0.5 font-mono text-[0.85em]">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

export default function DemoChat() {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  // Bumped on every chip click so picking the current demo replays it.
  const [run, setRun] = useState(0);
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState('typing'); // typing | thinking | replying | done
  const [shownWords, setShownWords] = useState(0);
  const demo = demos[index];
  const words = demo.reply.split(' ');

  useEffect(() => {
    if (reduced) {
      setTyped(demo.user.length);
      setShownWords(demo.reply.split(' ').length);
      setPhase('done');
      return;
    }

    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    setTyped(0);
    setShownWords(0);
    setPhase('typing');

    let t = 500;
    for (let i = 1; i <= demo.user.length; i++) {
      at(t, () => setTyped(i));
      t += 42;
    }
    t += 350;
    at(t, () => setPhase('thinking'));
    t += 1200;
    at(t, () => setPhase('replying'));
    const count = demo.reply.split(' ').length;
    for (let i = 1; i <= count; i++) {
      at(t, () => setShownWords(i));
      t += 55;
    }
    at(t + 200, () => setPhase('done'));
    if (autoplay) at(t + 4500, () => setIndex((n) => (n + 1) % demos.length));

    return () => timers.forEach(clearTimeout);
  }, [index, run, autoplay, reduced, demo]);

  const sent = phase !== 'typing';

  return (
    <div>
      <div className="overflow-hidden rounded-3xl border border-ink-4 bg-ink-2 shadow-[0_24px_60px_-24px_rgb(0_0_0/0.7)]">
        <div className="flex items-center gap-2 border-b border-ink-4 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-ink-4" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink-4" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink-4" />
          <span className="ml-2 text-xs text-muted">Example chat</span>
        </div>

        <div className="flex h-[22rem] flex-col justify-end gap-5 p-4 sm:p-5" aria-live="polite">
          {sent && (
            <div className="flex justify-end">
              <p className="max-w-[85%] rounded-3xl bg-ink-3 px-4 py-2.5 text-[15px]">{demo.user}</p>
            </div>
          )}

          {phase === 'thinking' && (
            <div className="flex items-center gap-2.5">
              <AgentState status="thinking" size="sm" />
              <p className="shimmer animate-shimmer text-sm font-medium">Thinking...</p>
            </div>
          )}

          {(phase === 'replying' || phase === 'done') && (
            <div className="flex items-start gap-2.5">
              <BrandMark size={26} animated={false} className="mt-0.5" />
              <div className="min-w-0 max-w-[92%] text-[15px] leading-relaxed text-paper">
                <p>{withInlineCode(words.slice(0, shownWords).join(' '))}</p>
                {demo.code && phase === 'done' && (
                  <pre className="mt-3 overflow-x-auto rounded-2xl border border-ink-4 bg-ink p-3.5 font-mono text-[12.5px] leading-relaxed text-paper/85">
                    {demo.code}
                  </pre>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="p-3 pt-0">
          <div className="flex items-center gap-2 rounded-full border border-ink-4 bg-ink-2 p-1.5 pl-4">
            <div className="flex h-9 flex-1 items-center text-sm">
              {!sent && typed > 0 ? (
                <span className="truncate text-paper">
                  {demo.user.slice(0, typed)}
                  <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-caret bg-haldi" />
                </span>
              ) : (
                <span className="text-muted">Message RGPT...</span>
              )}
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-haldi text-ink">
              <SendHorizontal size={17} />
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-muted">Try:</span>
        {demos.map((d, i) => (
          <button
            key={d.label}
            onClick={() => {
              setAutoplay(false);
              setIndex(i);
              setRun((r) => r + 1);
            }}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
              i === index
                ? 'border-paper bg-paper text-ink'
                : 'border-ink-4 text-paper/70 hover:bg-ink-3 hover:text-paper'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>
    </div>
  );
}
