import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white text-center">
      <p className="font-mono text-sm text-gray-400">404</p>
      <h1 className="mt-2 text-xl text-gray-900">This line doesn't exist.</h1>
      <Link to="/" className="mt-4 text-brand-600 hover:underline">Back home</Link>
    </div>
  );
}
