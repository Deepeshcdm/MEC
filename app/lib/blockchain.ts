import { Contract, JsonRpcProvider, Wallet } from "ethers";

type RequiredEnvName =
    | "CONTRACT_ADDRESS"
    | "CONTRACT_ABI_JSON"
    | "POLYGON_AMOY_RPC_URL"
    | "SERVER_WALLET_PRIVATE_KEY";

function getEnv(name: RequiredEnvName): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
    return value;
}

function getProvider(): JsonRpcProvider {
    return new JsonRpcProvider(getEnv("POLYGON_AMOY_RPC_URL"));
}

function getContract() {
    const address = getEnv("CONTRACT_ADDRESS");
    const abiJson = getEnv("CONTRACT_ABI_JSON");
    const abi = JSON.parse(abiJson);
    const provider = getProvider();
    const wallet = new Wallet(getEnv("SERVER_WALLET_PRIVATE_KEY"), provider);

    return new Contract(address, abi, wallet);
}

export async function storeVerification(hash: string, verdict: boolean): Promise<string> {
    const contract = getContract();
    const tx = await contract.storeVerification(hash, verdict);
    const receipt = await tx.wait();

    return receipt?.hash ?? tx.hash;
}

export async function checkVerification(hash: string): Promise<{
    verdict: boolean;
    timestamp: number;
    verifier: string;
    exists: boolean;
}> {
    const contract = getContract();
    const response = await contract.checkVerification(hash);

    const verdict = Boolean(response[0]);
    const timestamp = Number(response[1]);
    const verifier = String(response[2]);
    const exists = timestamp > 0;

    return { verdict, timestamp, verifier, exists };
}

export function getContractAddress(): string {
    return getEnv("CONTRACT_ADDRESS");
}
