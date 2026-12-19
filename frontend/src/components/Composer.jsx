import { ImagePlus, SendHorizontal, X } from 'lucide-react';
import TextareaAutosize from 'react-textarea-autosize';

// One rounded card with the attach button on the left and a round send button on the right.
// Shared by the welcome page and the chat page.
export default function Composer({
  value,
  onChange,
  onSubmit,
  textareaRef,
  placeholder = 'Message RGPT...',
  canSend,
  autoFocus = false,
  attach, // { fileInputRef, accept, onPick, preview, fileName, onClear } or undefined to hide the button
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-3xl border border-paper-3 bg-paper p-2 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.18)] transition-colors focus-within:border-paper-4 dark:border-ink-4 dark:bg-ink-2 dark:shadow-none dark:focus-within:border-muted/60"
    >
      {attach?.preview && (
        <div className="m-1 mb-2 inline-flex items-center gap-2 rounded-2xl bg-paper-2 p-1.5 pr-2 dark:bg-ink-3">
          <img src={attach.preview} alt="" className="h-12 w-12 rounded-xl object-cover" />
          <span className="max-w-[12rem] truncate text-xs text-muted">{attach.fileName}</span>
          <button
            type="button"
            onClick={attach.onClear}
            className="rounded-full p-1 text-muted transition hover:bg-paper-3 hover:text-ink dark:hover:bg-ink-4 dark:hover:text-paper"
            aria-label="Remove image"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      <div className="flex items-end gap-1.5">
        {attach && (
          <>
            <button
              type="button"
              onClick={() => attach.fileInputRef.current?.click()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-paper-2 hover:text-ink dark:hover:bg-ink-3 dark:hover:text-paper"
              aria-label="Attach an image"
              title="Attach an image"
            >
              <ImagePlus size={20} />
            </button>
            <input
              ref={attach.fileInputRef}
              type="file"
              accept={attach.accept}
              className="hidden"
              onChange={(e) => attach.onPick(e.target.files?.[0])}
            />
          </>
        )}
        <TextareaAutosize
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              onSubmit();
            }
          }}
          placeholder={placeholder}
          minRows={1}
          maxRows={8}
          autoFocus={autoFocus}
          className={`flex-1 resize-none bg-transparent py-2.5 text-[15px] leading-6 outline-none placeholder:text-muted ${attach ? 'px-1' : 'pl-4 pr-1'}`}
        />
        <button
          type="submit"
          disabled={!canSend}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-haldi text-ink transition hover:bg-haldi-deep disabled:cursor-not-allowed disabled:bg-paper-3 disabled:text-muted disabled:hover:bg-paper-3 dark:disabled:bg-ink-4 dark:disabled:hover:bg-ink-4"
          aria-label="Send message"
        >
          <SendHorizontal size={18} />
        </button>
      </div>
    </form>
  );
}
