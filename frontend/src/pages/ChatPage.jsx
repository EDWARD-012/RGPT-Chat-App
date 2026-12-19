import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { CircleAlert, X } from 'lucide-react';
import AgentState from '../components/AgentState';
import Composer from '../components/Composer';
import MessageBubble from '../components/MessageBubble';
import api, { errorMessage } from '../services/api';

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const ACCEPTED_IMAGES = 'image/png,image/jpeg,image/webp,image/heic,image/heif';
// The server gives up on Gemini before Vercel's 60 second limit, so this is
// only a backstop for a request that never comes back.
const SEND_TIMEOUT_MS = 70_000;
// After this long without a reply, tell the user it's still working.
const SLOW_REPLY_MS = 12_000;

export default function ChatPage() {
  const { chatId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { refreshChats } = useOutletContext();

  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | missing | error
  const [input, setInput] = useState('');
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [isSlow, setIsSlow] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const sentInitialFor = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  useEffect(() => {
    if (!isSending) {
      setIsSlow(false);
      return;
    }
    const timer = setTimeout(() => setIsSlow(true), SLOW_REPLY_MS);
    return () => clearTimeout(timer);
  }, [isSending]);

  // Load the chat whenever the URL changes.
  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setMessages([]);
    setError('');
    api
      .get(`chats/${chatId}/`)
      .then((res) => {
        if (cancelled) return;
        if (!Array.isArray(res.data?.messages)) throw new Error('Unexpected response for this chat');
        setMessages(res.data.messages);
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus(err.response?.status === 404 ? 'missing' : 'error');
        setError(errorMessage(err, 'Could not load this chat.'));
      });
    return () => {
      cancelled = true;
    };
  }, [chatId]);

  // Preview for the image waiting in the composer.
  useEffect(() => {
    if (!file) {
      setFilePreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setFilePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const selectFile = (selected) => {
    if (!selected) return;
    if (!selected.type.startsWith('image/')) {
      setError('Only images can be attached.');
      return;
    }
    if (selected.size > MAX_IMAGE_BYTES) {
      setError('Images must be 4 MB or smaller.');
      return;
    }
    setError('');
    setFile(selected);
  };

  const clearFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const sendMessage = useCallback(
    async (text, attachment) => {
      const trimmed = text.trim();
      if (!trimmed && !attachment) return true;

      const tempId = `pending-${Date.now()}`;
      const localPreview = attachment ? URL.createObjectURL(attachment) : null;
      setMessages((prev) => [
        ...prev,
        {
          id: tempId,
          text: trimmed,
          is_from_user: true,
          attachment: attachment ? { name: attachment.name, type: attachment.type } : null,
          localPreview,
        },
      ]);
      setIsSending(true);
      setError('');

      const form = new FormData();
      if (trimmed) form.append('text', trimmed);
      if (attachment) form.append('file_upload', attachment);

      try {
        const res = await api.post(`chats/${chatId}/messages/`, form, { timeout: SEND_TIMEOUT_MS });
        if (!res.data?.user_message || !res.data?.bot_message) throw new Error('Unexpected response for a message');
        setMessages((prev) => [
          ...prev.map((m) => (m.id === tempId ? { ...res.data.user_message, localPreview } : m)),
          res.data.bot_message,
        ]);
        refreshChats();
        return true;
      } catch (err) {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        if (localPreview) URL.revokeObjectURL(localPreview);
        setError(errorMessage(err, "Your message couldn't be sent. Please try again."));
        return false;
      } finally {
        setIsSending(false);
      }
    },
    [chatId, refreshChats],
  );

  // A suggestion picked on the welcome page arrives as router state.
  useEffect(() => {
    const initialMessage = location.state?.initialMessage;
    if (status !== 'ready' || !initialMessage || sentInitialFor.current === chatId) return;
    sentInitialFor.current = chatId;
    navigate(location.pathname, { replace: true, state: null });
    sendMessage(initialMessage);
  }, [status, chatId, location.state, location.pathname, navigate, sendMessage]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (isSending || (!input.trim() && !file)) return;
    const text = input;
    const attachment = file;
    setInput('');
    clearFile();
    const ok = await sendMessage(text, attachment);
    if (!ok) {
      // Put the message back so it can be retried.
      setInput(text);
      if (attachment) setFile(attachment);
    }
    textareaRef.current?.focus();
  };

  if (status === 'loading') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2">
        <AgentState status="thinking" size="md" />
        <p className="text-sm text-muted">Loading chat...</p>
      </div>
    );
  }

  if (status === 'missing' || status === 'error') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
        <AgentState status="error" size="lg" />
        <p className="max-w-sm text-muted">
          {status === 'missing' ? "This chat doesn't exist or was deleted." : error}
        </p>
        <Link
          to="/"
          className="rounded-full border border-paper-3 px-4 py-2 text-sm font-medium transition hover:bg-paper-2 dark:border-ink-4 dark:hover:bg-ink-3"
        >
          Back to home
        </Link>
      </div>
    );
  }

  const canSend = Boolean(!isSending && (input.trim() || file));

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scroll flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-8 px-4 py-6">
          {messages.length === 0 && !isSending && (
            <div className="flex flex-col items-center pt-12 text-center">
              <AgentState status="idle" size="lg" />
              <p className="mt-2 text-2xl font-semibold tracking-tight">Bolo, kya poochna hai?</p>
              <p className="mt-1.5 text-sm text-muted">Type a message below, or attach an image and ask about it.</p>
            </div>
          )}

          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {isSending && (
            <div className="flex items-center gap-3" role="status">
              <AgentState status={isSlow ? 'working' : 'thinking'} size="sm" />
              <p className="shimmer animate-shimmer text-sm font-medium">{isSlow ? 'Gemini is slow right now, still waiting...' : 'Thinking...'}</p>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      <div className="px-4 pb-4 pt-2">
        <div className="mx-auto max-w-3xl">
          {error && (
            <div
              role="alert"
              className="mb-2 flex items-start gap-2 rounded-2xl border border-chili/40 bg-chili/10 px-3.5 py-2.5 text-sm"
            >
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-chili" aria-hidden="true" />
              <span className="flex-1">{error}</span>
              <button onClick={() => setError('')} aria-label="Dismiss error" className="rounded-full p-0.5 hover:bg-chili/15">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <Composer
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            textareaRef={textareaRef}
            canSend={canSend}
            autoFocus
            attach={{
              fileInputRef,
              accept: ACCEPTED_IMAGES,
              onPick: selectFile,
              preview: filePreview,
              fileName: file?.name,
              onClear: clearFile,
            }}
          />
          <p className="mt-2.5 text-center text-xs text-muted">
            Enter to send, Shift + Enter for a new line. RGPT can get things wrong.
          </p>
        </div>
      </div>
    </div>
  );
}
