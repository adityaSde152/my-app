import { FileText, Download, Loader2 } from 'lucide-react';
import { formatTimestamp, formatBytes } from '../../../../utils/formatters';
import { MESSAGE_KIND } from '../../../../utils/constants';

export default function MessageBubble({ kind = MESSAGE_KIND.TEXT, from, text, at, name, size, url, receiving }) {
  const mine = from === 'me';

  return (
    <div className={`flex animate-rise-in ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-soft ${
          mine
            ? 'rounded-br-md bg-brand-500 text-white'
            : 'rounded-bl-md border border-gray-100 bg-white text-gray-900'
        }`}
      >
        {kind === MESSAGE_KIND.TEXT && <p className="whitespace-pre-wrap break-words">{text}</p>}

        {kind === MESSAGE_KIND.VOICE && (
          <div className="flex min-w-[180px] items-center gap-2">
            {receiving ? (
              <span className={`flex items-center gap-2 text-xs ${mine ? 'text-white/80' : 'text-gray-500'}`}>
                <Loader2 size={14} className="animate-spin" /> Receiving voice note…
              </span>
            ) : (
              <audio controls src={url} className="h-9 w-full" style={{ minWidth: 180 }} />
            )}
          </div>
        )}

        {kind === MESSAGE_KIND.FILE && (
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                mine ? 'bg-white/20' : 'bg-brand-50'
              }`}
            >
              <FileText size={18} className={mine ? 'text-white' : 'text-brand-600'} />
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium">{name}</p>
              <p className={`text-xs ${mine ? 'text-white/75' : 'text-gray-500'}`}>
                {receiving ? 'Receiving…' : formatBytes(size)}
              </p>
            </div>
            {!receiving && (
              <a
                href={url}
                download={name}
                className={`ml-1 shrink-0 rounded-full p-1.5 ${
                  mine ? 'hover:bg-white/20' : 'hover:bg-gray-100'
                }`}
                aria-label={`Download ${name}`}
              >
                <Download size={16} />
              </a>
            )}
          </div>
        )}

        <span className={`mt-1 block text-right text-[10px] ${mine ? 'text-white/70' : 'text-gray-400'}`}>
          {formatTimestamp(new Date(at))}
        </span>
      </div>
    </div>
  );
}
