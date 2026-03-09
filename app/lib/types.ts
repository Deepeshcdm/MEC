export type SupportedMedia = "image" | "audio" | "video";

export interface AnalysisResponse {
    hash: string;
    probability: number;
    verdict: boolean;
    mediaType: SupportedMedia;
    txHash: string;
    contractAddress: string;
}

export interface VerifyResponse {
    hash: string;
    exists: boolean;
    verdict: boolean;
    timestamp: number;
    verifier: string;
}
