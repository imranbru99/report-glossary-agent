"use client";

export default function DeskError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card max-w-xl">
      <h1 className="text-3xl">The desk could not finish this page.</h1>
      <button className="btn btn-primary mt-4" type="button" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
