export type Status = "idle" | "scanning" | "analyzing" | "done";
export type Ingredient = { name: string; allergens: string[] };
export type AnalysisRow = { nutrient: string; value: string };
export type LabelWarning = { statement: string; allergens: string[] };

export type LabelData = {
    ingredients: Ingredient[];
    guaranteedAnalysis: AnalysisRow[];
    warnings: LabelWarning[];
};