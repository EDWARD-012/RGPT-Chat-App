import { useState } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Clipboard, ClipboardCheck, ImageIcon } from 'lucide-react';
import SyntaxHighlighter from '../lib/highlighter';
import BrandMark from './BrandMark';

const MotionDiv = motion.div;

const CodeBlock = ({ className, children }) => {
  const [copied, setCopied] = useState(false);
  const code = String(children).replace(/\n$/, '');
  const language = /language-([\w+#-]+)/.exec(className || '')?.[1];

  // Inline `code` has no language and no line breaks.
  if (!language && !code.includes('\n')) {
    return (
      <code className="rounded-md bg-ink/[0.06] px-1.5 py-0.5 font-mono text-[0.88em] before:content-none after:content-none dark:bg-paper/10">
        {children}
      </code>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be blocked; nothing else to do.
    }
  };

  return (
    <div className="not-prose my-4 overflow-hidden rounded-2xl border border-ink-4 bg-ink-2 text-sm">
      <div className="flex items-center justify-between border-b border-ink-4 px-4 py-2">
        <span className="font-mono text-xs text-[#9b9ba3]">{language || 'text'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs text-[#9b9ba3] transition hover:bg-ink-4 hover:text-paper"
        >
          {copied ? <ClipboardCheck size={14} /> : <Clipboard size={14} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        style={oneDark}
        language={language || 'text'}
        PreTag="div"
        customStyle={{ margin: 0, padding: '1rem', background: 'transparent', fontFamily: 'var(--font-mono)' }}
        codeTagProps={{ style: { fontFamily: 'var(--font-mono)' } }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
};

// Code blocks draw their own container, so skip the extra <pre>.
const Pre = ({ children }) => <>{children}</>;

function Attachment({ message }) {
  if (message.localPreview) {
    return <img src={message.localPreview} alt={message.attachment?.name || ''} className="mb-2 max-h-64 rounded-2xl" />;
  }
  return (
    <p className="mb-1 inline-flex items-center gap-1.5 rounded-lg bg-ink/[0.06] px-2 py-1 text-xs dark:bg-paper/10">
      <ImageIcon size={14} aria-hidden="true" />
      {message.attachment.name}
    </p>
  );
}

const enter = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { type: 'spring', stiffness: 380, damping: 32 },
};

// Your message is a soft grey pill on the right. RGPT's answer is plain text on the page, with the small logo beside it.
export default function MessageBubble({ message }) {
  const isUser = message.is_from_user;

  if (isUser) {
    return (
      <MotionDiv {...enter} className="flex justify-end">
        <div className="min-w-0 max-w-[85%] rounded-3xl bg-paper-2 px-4 py-2.5 text-[15px] leading-6 dark:bg-ink-3">
          {message.attachment && <Attachment message={message} />}
          {message.text && <p className="whitespace-pre-wrap break-words">{message.text}</p>}
        </div>
      </MotionDiv>
    );
  }

  return (
    <MotionDiv {...enter} className="flex items-start gap-3">
      <BrandMark size={26} animated={false} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        {message.text && (
          <div className="prose prose-sm prose-rgpt prose-rgpt-themed max-w-none break-words text-[15px] leading-7 prose-p:my-3 prose-pre:my-0 prose-li:my-1">
            <ReactMarkdown components={{ code: CodeBlock, pre: Pre }}>{message.text}</ReactMarkdown>
          </div>
        )}
      </div>
    </MotionDiv>
  );
}
