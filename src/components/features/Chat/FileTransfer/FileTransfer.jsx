import { useRef } from 'react';
import { Paperclip } from 'lucide-react';
import { formatBytes } from '../../../../utils/formatters';
import { MAX_FILE_SIZE_BYTES } from '../../../../utils/constants';

/**
 * Just the attach trigger now — the actual transfer preview/progress
 * shows up as a message bubble in the chat feed itself (see MessageBubble),
 * the same way any other chat app treats a sent file.
 */
export default function FileTransfer({ onSendFile, disabled }) {
  const inputRef = useRef(null);

  const handlePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE_BYTES) {
      // eslint-disable-next-line no-alert
      alert(`File exceeds the ${formatBytes(MAX_FILE_SIZE_BYTES)} limit for a single transfer.`);
      e.target.value = '';
      return;
    }
    onSendFile(file);
    e.target.value = '';
  };

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        className="rounded-full p-2.5 text-gray-500 transition-colors hover:bg-brand-50 hover:text-brand-600 disabled:opacity-40"
        aria-label="Attach a file"
      >
        <Paperclip size={19} />
      </button>
      <input ref={inputRef} type="file" hidden onChange={handlePick} />
    </>
  );
}
