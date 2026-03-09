import { createHash } from "node:crypto";

export async function sha256FromFile(file: File): Promise<string> {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);

    return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}

export function sha256FromBuffer(buffer: Buffer): string {
    return createHash("sha256").update(buffer).digest("hex");
}
