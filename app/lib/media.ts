import type { SupportedMedia } from "@/app/lib/types";

export const MAX_UPLOAD_SIZE_BYTES = 25 * 1024 * 1024;

export function detectMediaType(mimeType: string): SupportedMedia | null {
    if (mimeType.startsWith("image/")) {
        return "image";
    }

    if (mimeType.startsWith("audio/")) {
        return "audio";
    }

    if (mimeType.startsWith("video/")) {
        return "video";
    }

    return null;
}
