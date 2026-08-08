import { Link } from 'react-router-dom';
import { MessageCircle, ShieldCheck, Zap } from 'lucide-react';
import Button from '../../components/common/Button';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
            <MessageCircle size={17} className="text-white" />
          </div>
          <span className="font-semibold text-gray-900">Wire</span>
        </div>
      </header>

      <main className="flex flex-col items-center px-6 py-20 text-center sm:py-28">
        <span className="mb-5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium uppercase tracking-wide text-brand-700">
          Live · Peer-to-peer · Nothing stored
        </span>
        <h1 className="max-w-2xl text-4xl font-semibold leading-tight text-gray-900 sm:text-5xl">
          A conversation that exists only while you&apos;re having it.
        </h1>
        <p className="mt-5 max-w-lg text-gray-500">
          Text, voice, video, and files travel directly between you and the person
          you&apos;re talking to — encrypted end-to-end. Our server never sees it,
          and never keeps it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/connect"><Button>Connect now — no account needed</Button></Link>
          <Link to="/signup"><Button variant="ghost">Create an account (coming soon)</Button></Link>
        </div>

        <div className="mt-20 grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-3">
          <Feature icon={<ShieldCheck size={18} />} title="Encrypted by default" desc="Every byte is end-to-end encrypted by the browser itself." />
          <Feature icon={<Zap size={18} />} title="Nothing to leak" desc="No server ever holds your messages, calls, or files." />
          <Feature icon={<MessageCircle size={18} />} title="Text, voice, video, files" desc="One live connection carries everything you send." />
        </div>
      </main>
    </div>
  );
}

function Feature({ icon, title, desc }) {
  return (
    <div className="rounded-2xl border border-gray-100 p-5 text-left">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
        {icon}
      </div>
      <p className="mb-1 text-sm font-semibold text-gray-900">{title}</p>
      <p className="text-sm text-gray-500">{desc}</p>
    </div>
  );
}
