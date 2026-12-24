/**
 * Shown instead of an editor whose content failed to load. Rendering the empty
 * form would let Save overwrite (and delete the files of) the real content.
 */
export default function LoadError({ what }: { what: string }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center">
      <p className="text-sm font-semibold text-zinc-700">Couldn&apos;t load {what}. Nothing has been changed.</p>
      <button type="button" onClick={() => window.location.reload()} className="px-4 py-2 rounded-full bg-zinc-900 text-white text-xs font-semibold">
        Try again
      </button>
    </div>
  );
}
