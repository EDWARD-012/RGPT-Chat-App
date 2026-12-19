import { useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import AgentState from '../components/AgentState';
import Composer from '../components/Composer';

const suggestions = [
  'Explain recursion with a short C++ example',
  'Who made you?',
  'Help me plan a 7-day DSA revision schedule',
  'Process aur thread mein kya difference hai?',
];

export default function WelcomePage() {
  const { user } = useAuth();
  const { startChat } = useOutletContext();
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  const start = async (prompt) => {
    if (busy) return;
    setBusy(true);
    await startChat(prompt);
    setBusy(false);
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput('');
    start(text);
  };

  return (
    <div className="custom-scroll flex h-full flex-col items-center overflow-y-auto px-6 py-10">
      <div className="my-auto w-full max-w-2xl text-center">
        <AgentState status="idle" size="lg" className="mx-auto" />
        <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          Kya help chahiye, {user?.first_name || 'dost'}?
        </h1>
        <p className="mt-2 text-muted">Ask in English or Hinglish. You can attach an image once the chat starts.</p>

        <div className="mt-8 text-left">
          <Composer
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            textareaRef={textareaRef}
            canSend={Boolean(input.trim()) && !busy}
            autoFocus
          />
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {suggestions.map((prompt) => (
            <button
              key={prompt}
              onClick={() => start(prompt)}
              disabled={busy}
              className="rounded-full border border-paper-3 px-3.5 py-1.5 text-sm text-ink/80 transition hover:bg-paper-2 hover:text-ink disabled:opacity-60 dark:border-ink-4 dark:text-paper/80 dark:hover:bg-ink-3 dark:hover:text-paper"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
