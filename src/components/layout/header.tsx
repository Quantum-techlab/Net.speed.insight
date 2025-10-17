import Link from 'next/link';
import { Zap } from 'lucide-react';
import TestHistorySheet from '@/components/history/test-history-sheet';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 py-3 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-6 lg:px-8">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Zap className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold text-foreground">
            NetSpeed Insights
          </h1>
        </Link>
        <div className="flex items-center gap-2">
          <TestHistorySheet />
        </div>
      </div>
    </header>
  );
}
