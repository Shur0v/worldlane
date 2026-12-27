import Link from 'next/link';

export default function ArticleNotFound() {
  return <main className="min-h-screen flex flex-col items-center justify-center gap-6 px-6 text-center"><h1 className="font-serif text-4xl">This story could not be found.</h1><Link href="/" className="underline">Return to WORLDLANE</Link></main>;
}
