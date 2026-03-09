import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-6 py-12">
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">TruthChain / DeepTrust</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">
          AI Deepfake Detection + Blockchain Proof
        </h1>
        <p className="mt-4 max-w-3xl text-slate-700">
          Analyze media with AI, generate SHA-256 fingerprints, and store tamper-proof verification metadata on Polygon
          Amoy. The blockchain stores only proof, never the full media.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="rounded-md bg-sky-700 px-4 py-2 text-white hover:bg-sky-800" href="/upload">
            Start Upload Flow
          </Link>
          <Link className="rounded-md border border-slate-300 px-4 py-2 text-slate-800 hover:bg-slate-100" href="/verify">
            Open Verification Page
          </Link>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-4">
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold uppercase text-slate-600">1 Upload</h2>
          <p className="mt-2 text-sm text-slate-700">User uploads image, audio, or video.</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold uppercase text-slate-600">2 Analyze</h2>
          <p className="mt-2 text-sm text-slate-700">AI returns deepfake probability.</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold uppercase text-slate-600">3 Hash + Store</h2>
          <p className="mt-2 text-sm text-slate-700">SHA-256 hash and verdict go on-chain.</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold uppercase text-slate-600">4 Verify</h2>
          <p className="mt-2 text-sm text-slate-700">Another user re-hashes and verifies proof.</p>
        </article>
      </section>
    </main>
  );
}
