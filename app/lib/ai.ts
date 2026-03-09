import type { SupportedMedia } from "@/app/lib/types";

const GOOGLE_AI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_GOOGLE_AI_MODEL = "gemini-1.5-flash";
const MAX_BASE64_SAMPLE_CHARS = 12000;

function getGoogleAiApiKey(): string {
    const value = process.env.GOOGLE_AI_STUDIO_API_KEY;
    if (!value) {
        throw new Error("Missing required environment variable: GOOGLE_AI_STUDIO_API_KEY");
    }

    return value;
}

function getGoogleAiModel(): string {
    return process.env.GOOGLE_AI_MODEL ?? DEFAULT_GOOGLE_AI_MODEL;
}

function clampProbability(value: number): number {
    if (!Number.isFinite(value)) {
        return 0;
    }

    return Math.max(0, Math.min(1, value));
}

function normalizeProbability(payload: unknown): number {
    if (typeof payload !== "object" || payload === null) {
        return 0;
    }

    const data = payload as Record<string, unknown>;
    if (typeof data.fake_probability === "number") {
        return clampProbability(data.fake_probability);
    }

    if (typeof data.probability === "number") {
        return clampProbability(data.probability);
    }

    if (typeof data.score === "number") {
        return clampProbability(data.score);
    }

    return 0;
}

function extractProbabilityFromGoogleAi(payload: unknown): number {
    if (typeof payload !== "object" || payload === null) {
        throw new Error("Google AI Studio returned an invalid response payload.");
    }

    const root = payload as Record<string, unknown>;
    const candidates = root.candidates;
    if (!Array.isArray(candidates) || candidates.length === 0) {
        throw new Error("Google AI Studio returned no candidates.");
    }

    const firstCandidate = candidates[0] as Record<string, unknown>;
    const content = firstCandidate.content as Record<string, unknown> | undefined;
    const parts = content?.parts;
    const firstPart = Array.isArray(parts)
        ? (parts[0] as Record<string, unknown> | undefined)
        : undefined;
    const text = firstPart?.text;

    if (typeof text === "string") {
        try {
            return normalizeProbability(JSON.parse(text));
        } catch {
            const extracted = text.match(/(?:fake_probability|probability|score)\s*[:=]\s*(0(?:\.\d+)?|1(?:\.0+)?)/i);
            if (extracted?.[1]) {
                return clampProbability(Number(extracted[1]));
            }
            throw new Error("Google AI Studio response was not valid JSON probability output.");
        }
    }

    throw new Error("Google AI Studio response did not include textual completion content.");
}

export async function analyzeMedia(
    fileBuffer: Buffer,
    mediaType: SupportedMedia,
): Promise<number> {
    const model = getGoogleAiModel();
    const apiKey = getGoogleAiApiKey();
    const base64Sample = fileBuffer.toString("base64").slice(0, MAX_BASE64_SAMPLE_CHARS);
    const response = await fetch(`${GOOGLE_AI_BASE_URL}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            generationConfig: {
                temperature: 0,
            },
            contents: [
                {
                    role: "user",
                    parts: [
                        {
                            text:
                                "You are a deepfake risk scorer. Return strictly compact JSON with one numeric field: fake_probability (0 to 1). No markdown.\n" +
                                `Analyze this ${mediaType} payload sample for deepfake likelihood. ` +
                                "Respond only with JSON like {\"fake_probability\":0.42}.\n" +
                                `media_type=${mediaType}\nsize_bytes=${fileBuffer.length}\nbase64_sample=${base64Sample}`,
                        },
                    ],
                },
            ],
        }),
        cache: "no-store",
    });

    if (!response.ok) {
        const message = await response.text();

        if (response.status === 401 || response.status === 403) {
            throw new Error(
                "Google AI Studio authentication failed. Set a valid GOOGLE_AI_STUDIO_API_KEY in .env.local.",
            );
        }

        throw new Error(`Google AI Studio request failed: ${response.status} ${message}`);
    }

    const payload = (await response.json()) as unknown;
    return extractProbabilityFromGoogleAi(payload);
}
