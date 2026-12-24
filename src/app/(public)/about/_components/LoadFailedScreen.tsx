export default function LoadFailedScreen() {
  return (
    <div role="alert" className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">The profile could not be loaded. Please try again.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-900 dark:bg-white text-white dark:text-zinc-900"
      >
        Retry
      </button>
    </div>
  );
}
