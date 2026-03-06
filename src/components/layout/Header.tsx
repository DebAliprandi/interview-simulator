import Link from 'next/link';

export default function Header() {
  return (
    <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm">
            AI
          </div>
          <span className="font-semibold text-foreground group-hover:text-primary transition-colors">
            Interview Simulator
          </span>
        </Link>
        <nav className="flex items-center gap-4">
          <Link
            href="/simulator"
            className="text-sm text-muted hover:text-foreground transition-colors"
          >
            Practice
          </Link>
        </nav>
      </div>
    </header>
  );
}
