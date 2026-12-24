import { AlertCircle } from "lucide-react";

export default function NotConfiguredScreen() {
  return (
    <div className="container mx-auto px-4 py-32 min-h-screen max-w-4xl flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 rounded-3xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center mb-6 shadow-sm">
        <AlertCircle className="w-8 h-8 text-zinc-400" />
      </div>
      <h1 className="text-3xl font-black text-zinc-900 dark:text-white mb-2 tracking-tight">
        Profile Not Configured
      </h1>
      <p className="text-sm text-zinc-500 max-w-md">
        The about profile data has not been seeded yet. Check back soon or visit the contact page.
      </p>
    </div>
  );
}
