import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { CircleAlert, Github, LoaderCircle } from 'lucide-react';
import BrandMark, { Wordmark } from '../components/BrandMark';
import DemoChat from '../components/DemoChat';
import api, { errorMessage } from '../services/api';
import { useAuth } from '../context/useAuth';

const GITHUB_URL = 'https://github.com/EDWARD-012/RGPT-Chat-App';

const phrases = [
  'samjha do',
  'yeh error kya hai?',
  'dry run karke dikhao',
  'C++ mein likh do',
  'time complexity batao',
  'optimize karo',
  'segfault kyun?',
  'edge cases?',
];

const features = [
  {
    title: 'Hinglish mein jawab',
    text: 'Answers in a mix of Hindi and English, the way a friend would explain it.',
  },
  {
    title: 'C++ by default',
    text: 'Highlighted code with a copy button. Ask for Python or JavaScript and it switches.',
  },
  {
    title: 'Screenshot? Bhej do',
    text: 'Attach an image of an error, a diagram or a question and ask about it.',
  },
  {
    title: 'History stays',
    text: 'Chats are saved to your account. Pin, rename, search or delete them from the sidebar.',
  },
];

export default function LoginPage() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');
  const googleConfigured = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

  if (token) return <Navigate to="/" replace />;

  const handleSuccess = async ({ credential }) => {
    setSigningIn(true);
    setError('');
    try {
      const res = await api.post('auth/google/', { token: credential });
      login(res.data);
      navigate('/', { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Sign-in failed. Please try again.'));
      setSigningIn(false);
    }
  };

  return (
    <div className="dark custom-scroll h-full overflow-y-auto overflow-x-hidden bg-ink text-paper">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <a href="/login" className="group flex items-center gap-2.5" aria-label="RGPT home">
          <BrandMark size={34} className="transition-transform duration-300 group-hover:-rotate-6" />
          <Wordmark className="text-xl" />
        </a>
        <nav className="flex items-center text-sm">
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-paper/70 transition hover:bg-ink-3 hover:text-paper">
            <Github size={15} aria-hidden="true" />
            <span className="hidden sm:inline">Source</span>
          </a>
        </nav>
      </header>

      <main className="mx-auto grid max-w-6xl gap-14 px-6 pb-16 pt-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-12 lg:pt-12">
        <section className="min-w-0">
          <p className="inline-flex rounded-full border border-ink-4 px-3 py-1 text-xs text-muted">Gemini · Django · React</p>
          <h1 className="mt-6 text-5xl font-semibold leading-[1.04] tracking-tight sm:text-6xl xl:text-7xl">
            Bug mila?
            <br />
            <span className="relative inline-block text-haldi">
              Pooch le.
              <svg
                viewBox="0 0 300 20"
                preserveAspectRatio="none"
                className="absolute -bottom-3 left-0 h-3.5 w-full text-haldi/70"
                aria-hidden="true"
              >
                <path
                  d="M3 14c30-9 55-9 80-2s50 8 75-1 52-9 78-1 40 6 61-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-paper/70">
            RGPT is a coding buddy that answers in Hinglish. Paste an error, ask it to explain a concept or send a
            screenshot. It runs on Google Gemini, and your chats are saved when you sign in.
          </p>

          <div className="mt-8 flex min-h-[44px] flex-wrap items-center gap-4">
            {!googleConfigured ? (
              <p className="text-sm text-haldi">Google sign-in isn't configured for this deployment yet.</p>
            ) : signingIn ? (
              <p className="flex items-center gap-2 text-paper/80">
                <LoaderCircle className="h-5 w-5 animate-spin text-haldi" aria-hidden="true" />
                Signing you in...
              </p>
            ) : (
              <GoogleLogin
                onSuccess={handleSuccess}
                onError={() => setError('Google sign-in was cancelled or failed. Please try again.')}
                theme="outline"
                shape="pill"
                size="large"
                text="continue_with"
              />
            )}
            <span className="text-sm text-muted">Free demo, no setup</span>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 flex max-w-md items-start gap-2 rounded-2xl border border-chili/40 bg-chili/10 px-3.5 py-2.5 text-sm text-paper"
            >
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-chili" aria-hidden="true" />
              {error}
            </p>
          )}
        </section>

        <section aria-label="Example conversation" className="min-w-0">
          <DemoChat />
        </section>
      </main>

      <div className="overflow-hidden border-y border-ink-4 py-3.5 text-paper/50" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap text-sm">
          {[...phrases, ...phrases].map((phrase, i) => (
            <span key={i} className="flex items-center gap-8">
              {phrase}
              <span className="text-haldi/60">·</span>
            </span>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="max-w-lg text-3xl font-semibold leading-tight tracking-tight">What it's good at</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <li
              key={feature.title}
              className="rounded-3xl border border-ink-4 bg-ink-2 p-6 transition-colors duration-300 hover:bg-ink-3"
            >
              <h3 className="text-base font-semibold leading-snug">{feature.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{feature.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="border-t border-ink-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-6 text-sm text-muted">
          <p>Built by Ravi Kumar Gupta (EDWARD7780)</p>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="transition hover:text-paper">
            GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
