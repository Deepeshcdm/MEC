import { checkVerification } from "@/app/lib/blockchain";

export const runtime = "nodejs";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const hash = (searchParams.get("hash") ?? "").trim().toLowerCase();

        if (!/^[a-f0-9]{64}$/.test(hash)) {
            return Response.json(
                { error: "Provide a valid 64-character SHA-256 hash." },
                { status: 400 },
            );
        }

        const verification = await checkVerification(hash);

        return Response.json(
            {
                hash,
                exists: verification.exists,
                verdict: verification.verdict,
                timestamp: verification.timestamp,
                verifier: verification.verifier,
            },
            { status: 200 },
        );
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown verification error.";
        return Response.json({ error: message }, { status: 500 });
    }
}
