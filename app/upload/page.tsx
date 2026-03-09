"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { sha256FromFile } from "@/app/lib/hash";
import type { AnalysisResponse } from "@/app/lib/types";

function toPercent(probability: number): string {
    return `${(probability * 100).toFixed(2)}%`;
}

function explorerTxUrl(txHash: string): string {
    const base = process.env.NEXT_PUBLIC_AMOY_EXPLORER_BASE ?? "https://amoy.polygonscan.com";
    return `${base}/tx/${txHash}`;
}

export default function UploadPage() {
    const [file, setFile] = useState<File | null>(null);
    const [localHash, setLocalHash] = useState<string>("");
    const [isHashing, setIsHashing] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string>("");
    const [result, setResult] = useState<AnalysisResponse | null>(null);

    const canSubmit = useMemo(() => Boolean(file) && !isSubmitting, [file, isSubmitting]);

    async function onFileSelected(nextFile: File | null) {
        setFile(nextFile);
        setResult(null);
        setError("");
        setLocalHash("");

        if (!nextFile) {
            return;
        }

        setIsHashing(true);
        try {
            const hash = await sha256FromFile(nextFile);
            setLocalHash(hash);
        } catch {
            setError("Failed to generate SHA-256 hash in browser.");
        } finally {
            setIsHashing(false);
        }
    }

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!file) {
            return;
        }

        setIsSubmitting(true);
        setResult(null);
        setError("");

        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await fetch("/api/analyze", {
                method: "POST",
                body: formData,
            });

            const payload = (await response.json()) as AnalysisResponse | { error?: string };
            if (!response.ok) {
                const message = "error" in payload ? payload.error : "Analysis request failed.";
                throw new Error(message);
            }

            setResult(payload as AnalysisResponse);
        } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : "Unexpected upload error.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="mx-auto min-h-screen w-full max-w-4xl px-6 py-10">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold">TruthChain Upload</h1>
                    <p className="mt-2 text-sm text-slate-600">
                        Upload media, detect deepfake probability, and store proof metadata on Polygon Amoy.
                    </p>
                </div>
                <div className="flex gap-3 text-sm">
                    <Link className="rounded-md border border-slate-300 px-3 py-2 hover:bg-slate-100" href="/">
                        Home
                    </Link>
                    <Link className="rounded-md border border-slate-300 px-3 py-2 hover:bg-slate-100" href="/verify">
                        Verify
                    </Link>
                </div>
            </header>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <form className="space-y-4" onSubmit={onSubmit}>
                    <label className="block text-sm font-medium">Media file (image, audio, or video)</label>
                    <input
                        className="w-full rounded-md border border-slate-300 p-3"
                        type="file"
                        accept="image/*,audio/*,video/*"
                        onChange={(event) => onFileSelected(event.target.files?.[0] ?? null)}
                    />

                    {isHashing ? <p className="text-sm text-slate-600">Hashing file locally...</p> : null}
                    {localHash ? (
                        <div className="rounded-md bg-slate-100 p-3 font-mono text-xs break-all">
                            Local SHA-256: {localHash}
                        </div>
                    ) : null}

                    <button
                        className="rounded-md bg-sky-700 px-4 py-2 text-white disabled:cursor-not-allowed disabled:bg-slate-400"
                        type="submit"
                        disabled={!canSubmit}
                    >
                        {isSubmitting ? "Analyzing + Writing On-Chain..." : "Analyze and Store Proof"}
                    </button>
                </form>

                {error ? <p className="mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}

                {result ? (
                    <div className="mt-6 space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm">
                        <p>
                            <strong>Verdict:</strong> {result.verdict ? "AI Generated" : "Likely Authentic"}
                        </p>
                        <p>
                            <strong>Fake Probability:</strong> {toPercent(result.probability)}
                        </p>
                        <p>
                            <strong>Media Type:</strong> {result.mediaType}
                        </p>
                        <p className="font-mono text-xs break-all">
                            <strong>Hash:</strong> {result.hash}
                        </p>
                        <p className="font-mono text-xs break-all">
                            <strong>Tx Hash:</strong> {result.txHash}
                        </p>
                        <a
                            className="inline-block rounded-md border border-emerald-500 px-3 py-2 text-emerald-800 hover:bg-emerald-100"
                            href={explorerTxUrl(result.txHash)}
                            target="_blank"
                            rel="noreferrer"
                        >
                            View Transaction on Amoy Explorer
                        </a>
                    </div>
                ) : null}
            </section>
        </main>
    );
}
