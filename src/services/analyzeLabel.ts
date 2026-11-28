export type LabelData = {
    ingredients: string[];
    guaranteedAnalysis: { nutrient: string; value: string }[];
};

const ENDPOINT = process.env.EXPO_PUBLIC_LABEL_API_URL!;

export async function analyzeLabel(lines: string[]): Promise<LabelData> {
    const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: lines.join("\n") }),
    });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);

    const data = await res.json();
    return {
        ingredients: Array.isArray(data.ingredients) ? data.ingredients : [],
        guaranteedAnalysis: Array.isArray(data.guaranteedAnalysis) ? data.guaranteedAnalysis : [],
    };
}