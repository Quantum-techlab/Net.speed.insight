import Link from 'next/link';
import { Zap } from 'lucide-react';
import AuthButton from '@/components/auth/auth-button';
import TestHistorySheet from '@/components/history/test-history-sheet';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 py-4 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Zap className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold text-foreground">
            NetSpeed Insights
          </h1>
        </Link>
        <div className="flex items-center gap-2">
          <TestHistorySheet />
          <AuthButton />
        </div>
      </div>
    </header>
  );
}
