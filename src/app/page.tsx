import { Input } from "@/components/ui/input";
import { Search } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex-1 p-4 md:p-6 flex flex-col items-center justify-center">
      <div className="w-full max-w-lg">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search your study materials..."
            className="pl-10 py-6 text-base"
          />
        </div>
      </div>
    </main>
  );
}
