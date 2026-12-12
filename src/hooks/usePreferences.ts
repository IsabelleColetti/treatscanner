import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "treatScannerPrefs";

type Prefs = { allergens: string[]; lowFat: boolean };

export function usePreferences() {
    const [prefs, setPrefs] = useState<Prefs>({ allergens: [], lowFat: false });

    useEffect(() => {
        AsyncStorage.getItem(KEY)
            .then((raw) => {
                if (!raw) return;
                const p = JSON.parse(raw);
                setPrefs({
                    allergens: Array.isArray(p.allergens)
                        ? p.allergens.filter((x: unknown) => typeof x === "string")
                        : [],
                    lowFat: p.lowFat === true,
                });
            })
            .catch(() => {});
    }, []);

    const save = (next: Prefs) => {
        setPrefs(next);
        AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
    };

    const toggleAllergen = (name: string) =>
        save({
            ...prefs,
            allergens: prefs.allergens.includes(name)
                ? prefs.allergens.filter((a) => a !== name)
                : [...prefs.allergens, name],
        });

    const setLowFat = (lowFat: boolean) => save({ ...prefs, lowFat });

    return { allergens: prefs.allergens, lowFat: prefs.lowFat, toggleAllergen, setLowFat };
}