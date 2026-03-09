"use client";

import Link from "next/link";
import { useState } from "react";
import { sha256FromFile } from "@/app/lib/hash";
import type { VerifyResponse } from "@/app/lib/types";

function formatUnix(timestamp: number): string {
    if (!timestamp) {
        return "-";
    }

    return new Date(timestamp * 1000).toLocaleString();
}

export default function VerifyPage() {
    const [hashInput, setHashInput] = useState("");
    const [isHashing, setIsHashing] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState<VerifyResponse | null>(null);

    async function verifyByHash(hash: string) {
        setIsVerifying(true);
        setError("");
        setResult(null);

        try {
            const response = await fetch(`/api/verify?hash=${encodeURIComponent(hash.toLowerCase())}`, {
                method: "GET",
            });
            const payload = (await response.json()) as VerifyResponse | { error?: string };

            if (!response.ok) {
                const message = "error" in payload ? payload.error : "Verification request failed.";
                throw new Error(message);
            }

            setResult(payload as VerifyResponse);
        } catch (verifyError) {
            setError(verifyError instanceof Error ? verifyError.message : "Unexpected verification error.");
        } finally {
            setIsVerifying(false);
        }
    }

    async function onFileSelected(file: File | null) {
        if (!file) {
            return;
        }

        setIsHashing(true);
        setError("");
        try {
            const computed = await sha256FromFile(file);
            setHashInput(computed);
            await verifyByHash(computed);
        } catch {
            setError("Could not compute hash from selected file.");
        } finally {
            setIsHashing(false);
        }
    }

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        await verifyByHash(hashInput.trim());
    }

    return (
        <main className="mx-auto min-h-screen w-full max-w-4xl px-6 py-10">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold">TruthChain Verify</h1>
                    <p className="mt-2 text-sm text-slate-600">Check if a media hash has tamper-proof verification on-chain.</p>
                </div>
                <div className="flex gap-3 text-sm">
                    <Link className="rounded-md border border-slate-300 px-3 py-2 hover:bg-slate-100" href="/">
                        Home
                    </Link>
                    <Link className="rounded-md border border-slate-300 px-3 py-2 hover:bg-slate-100" href="/upload">
                        Upload
                    </Link>
                </div>
            </header>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4">
                    <label className="mb-2 block text-sm font-medium">Verify by file</label>
                    <input
                        className="w-full rounded-md border border-slate-300 p-3"
                        type="file"
                        accept="image/*,audio/*,video/*"
                        onChange={(event) => onFileSelected(event.target.files?.[0] ?? null)}
                    />
                    {isHashing ? <p className="mt-2 text-sm text-slate-600">Hashing selected file...</p> : null}
                </div>

                <form className="space-y-3" onSubmit={onSubmit}>
                    <label className="block text-sm font-medium">Or verify by SHA-256 hash</label>
                    <input
                        className="w-full rounded-md border border-slate-300 p-3 font-mono text-sm"
                        placeholder="64-character hex hash"
                        value={hashInput}
                        onChange={(event) => setHashInput(event.target.value)}
                    />
                    <button
                        className="rounded-md bg-slate-900 px-4 py-2 text-white disabled:cursor-not-allowed disabled:bg-slate-400"
                        type="submit"
                        disabled={isVerifying || hashInput.trim().length === 0}
                    >
                        {isVerifying ? "Verifying..." : "Verify on Polygon"}
                    </button>
                </form>

                {error ? <p className="mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}

                {result ? (
                    <div className="mt-6 rounded-lg border border-sky-200 bg-sky-50 p-4 text-sm">
                        <p className="font-mono text-xs break-all">
                            <strong>Hash:</strong> {result.hash}
                        </p>
                        <p>
                            <strong>Recorded On-Chain:</strong> {result.exists ? "Yes" : "No"}
                        </p>
                        {result.exists ? (
                            <>
                                <p>
                                    <strong>Verdict:</strong> {result.verdict ? "AI Generated" : "Likely Authentic"}
                                </p>
                                <p>
                                    <strong>Timestamp:</strong> {formatUnix(result.timestamp)}
                                </p>
                                <p className="font-mono text-xs break-all">
                                    <strong>Verifier:</strong> {result.verifier}
                                </p>
                            </>
                        ) : (
                            <p>No record found for this hash yet.</p>
                        )}
                    </div>
                ) : null}
            </section>
        </main>
    );
}
