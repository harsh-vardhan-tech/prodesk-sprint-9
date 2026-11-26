import Link from 'next/link';
import { Film } from 'lucide-react';

export default function MovieNotFound() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-24 text-center">
      <Film className="w-14 h-14 text-zinc-600 mx-auto mb-4" />
      <h1 className="text-2xl font-bold text-white mb-2">Movie Not Found</h1>
      <p className="text-sm text-zinc-400 mb-6">
        Sorry, we could not find details for that movie ID.
      </p>
      <Link
        href="/"
        className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[#e50914] text-white text-sm font-semibold hover:bg-red-700 transition-colors"
      >
        Back to Home
      </Link>
    </main>
  );
}
