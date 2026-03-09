import { analyzeMedia } from "@/app/lib/ai";
import { getContractAddress, storeVerification } from "@/app/lib/blockchain";
import { sha256FromBuffer } from "@/app/lib/hash";
import { detectMediaType, MAX_UPLOAD_SIZE_BYTES } from "@/app/lib/media";
import type { AnalysisResponse } from "@/app/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const maybeFile = formData.get("file");

        if (!(maybeFile instanceof File)) {
            return Response.json({ error: "Missing file in form data." }, { status: 400 });
        }

        if (maybeFile.size === 0) {
            return Response.json({ error: "Uploaded file is empty." }, { status: 400 });
        }

        if (maybeFile.size > MAX_UPLOAD_SIZE_BYTES) {
            return Response.json(
                { error: `File exceeds ${Math.round(MAX_UPLOAD_SIZE_BYTES / 1024 / 1024)}MB limit.` },
                { status: 413 },
            );
        }

        const mediaType = detectMediaType(maybeFile.type);
        if (!mediaType) {
            return Response.json(
                { error: "Unsupported media type. Upload image, audio, or video." },
                { status: 415 },
            );
        }

        const fileBuffer = Buffer.from(await maybeFile.arrayBuffer());
        const hash = sha256FromBuffer(fileBuffer);
        const probability = await analyzeMedia(fileBuffer, mediaType);
        const verdict = probability >= 0.5;
        const txHash = await storeVerification(hash, verdict);

        const result: AnalysisResponse = {
            hash,
            probability,
            verdict,
            mediaType,
            txHash,
            contractAddress: getContractAddress(),
        };

        return Response.json(result, { status: 200 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error during analysis.";
        return Response.json({ error: message }, { status: 500 });
    }
}
