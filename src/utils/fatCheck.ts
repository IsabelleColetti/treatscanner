export type FatStatus = "low" | "moderate" | "high" | "unconfirmed" | "unknown";

export type FatResult = {
    status: FatStatus;
    fatDryMatter?: number;
    basis?: "min" | "max";
    usedMoisture: boolean;
};

// Rule of thumb many vets use: under 10% fat on a dry-matter basis is "low fat".
export const LOW_FAT_MAX = 10;
export const HIGH_FAT_MIN = 20;

type Row = { nutrient: string; value: string };

const toNumber = (s: string): number | null => {
    const m = s.match(/\d+(?:\.\d+)?/);
    return m ? parseFloat(m[0]) : null;
};

export function checkFat(rows: Row[]): FatResult {
    const fats = rows
        .filter((r) => /\bfat\b/i.test(r.nutrient))
        .map((r) => ({
            value: toNumber(r.value),
            isMax: /max/i.test(`${r.nutrient} ${r.value}`),
        }))
        .filter((f): f is { value: number; isMax: boolean } => f.value !== null);

    if (fats.length === 0) return { status: "unknown", usedMoisture: false };

    // A maximum is an upper bound, so prefer it over a minimum.
    const best = fats.find((f) => f.isMax) ?? fats[0];

    const moistureRow = rows.find((r) => /moisture/i.test(r.nutrient));
    const moisture = moistureRow ? toNumber(moistureRow.value) : null;
    const usedMoisture = moisture !== null && moisture < 100;
    const dryMatter = usedMoisture ? 100 - (moisture as number) : 100;

    const fatDryMatter = (best.value / dryMatter) * 100;
    const basis = best.isMax ? "max" : "min";

    if (fatDryMatter >= HIGH_FAT_MIN) return { status: "high", fatDryMatter, basis, usedMoisture };
    if (fatDryMatter >= LOW_FAT_MAX) return { status: "moderate", fatDryMatter, basis, usedMoisture };
    // Under the cutoff: only confirmed low when the label gives a maximum
    return { status: best.isMax ? "low" : "unconfirmed", fatDryMatter, basis, usedMoisture };
}

export function describeFat(r: FatResult): { title: string; detail: string; good: boolean } {
    if (r.status === "unknown" || r.fatDryMatter === undefined) {
        return {
            title: "No fat value found",
            detail: "Couldn't find a crude fat line in the guaranteed analysis.",
            good: false,
        };
    }
    const dm = r.fatDryMatter.toFixed(1);
    const lead = r.basis === "min" ? "At least" : "About";
    const moistureNote = r.usedMoisture
        ? ""
        : " No moisture value was found, so moist treats would read higher on a dry-matter basis.";

    switch (r.status) {
        case "low":
            return {
                title: "Looks low fat",
                detail: `About ${dm}% fat on a dry-matter basis, under the ${LOW_FAT_MAX}% rule of thumb.${moistureNote}`,
                good: true,
            };
        case "unconfirmed":
            return {
                title: "Can't confirm low fat",
                detail: `The label only lists a minimum, which works out to ${dm}% fat on a dry-matter basis. The real amount can be higher.${moistureNote}`,
                good: false,
            };
        case "high":
            return {
                title: "High fat",
                detail: `${lead} ${dm}% fat on a dry-matter basis.${moistureNote}`,
                good: false,
            };
        default:
            return {
                title: "Not low fat",
                detail: `${lead} ${dm}% fat on a dry-matter basis, above the ${LOW_FAT_MAX}% rule of thumb.${moistureNote}`,
                good: false,
            };
    }
}