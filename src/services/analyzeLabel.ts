import type { LabelData } from "../constants/types";

const ENDPOINT = process.env.EXPO_PUBLIC_LABEL_API_URL;

export async function analyzeLabel(lines: string[], allergens: string[]): Promise<LabelData> {
    if (!ENDPOINT) {
        throw new Error("EXPO_PUBLIC_LABEL_API_URL is not set. Check .env and restart Metro with -c.");
    }

    const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: lines.join("\n"), allergens }),
    });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);

    const data = await res.json();

    return {
        ingredients: Array.isArray(data.ingredients)
            ? data.ingredients.map((i: { name?: unknown; allergens?: unknown }) => ({
                name: String(i.name ?? ""),
                allergens: Array.isArray(i.allergens) ? (i.allergens as string[]) : [],
            }))
            : [],
        guaranteedAnalysis: Array.isArray(data.guaranteedAnalysis)
            ? data.guaranteedAnalysis.map((r: { nutrient?: unknown; value?: unknown }) => ({
                nutrient: String(r.nutrient ?? ""),
                value: String(r.value ?? ""),
            }))
            : [],
        warnings: Array.isArray(data.warnings)
            ? data.warnings.map((w: { statement?: unknown; allergens?: unknown }) => ({
                statement: String(w.statement ?? ""),
                allergens: Array.isArray(w.allergens) ? (w.allergens as string[]) : [],
            }))
            : [],
    };
}