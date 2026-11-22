import { StyleSheet } from "react-native";
import type { Palette } from "@/constants/theme";

export const createStyles = (c: Palette) =>
    StyleSheet.create({
        container: { flex: 1, backgroundColor: c.bg },
        content: { flexGrow: 1, padding: 24, gap: 20 },

        header: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 8 },
        logo: {
            width: 42,
            height: 42,
            borderRadius: 13,
            backgroundColor: c.logoBg,
            alignItems: "center",
            justifyContent: "center",
        },
        title: { fontSize: 28, fontWeight: "700", color: c.text },
        subtitle: { fontSize: 16, lineHeight: 22, color: c.muted },

        scanArea: { alignItems: "center", marginVertical: 8 },
        ring: {
            width: 148,
            height: 148,
            borderRadius: 74,
            backgroundColor: c.ringOuter,
            alignItems: "center",
            justifyContent: "center",
        },
        button: {
            width: 100,
            height: 100,
            borderRadius: 50,
            backgroundColor: c.primary,
            borderWidth: 3,
            borderColor: c.buttonBorder,
            alignItems: "center",
            justifyContent: "center",
            shadowColor: c.primary,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.35,
            shadowRadius: 12,
        },
        scanLabel: { marginTop: 14, fontSize: 16, fontWeight: "600", color: c.text },
        hint: { marginTop: 2, fontSize: 13, color: c.muted },
        pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },

        card: {
            backgroundColor: c.card,
            borderRadius: 16,
            padding: 18,
            gap: 14,
            borderWidth: 1,
            borderColor: c.border,
        },
        cardTitle: { fontSize: 17, fontWeight: "700", color: c.text },
        tipRow: { flexDirection: "row", alignItems: "center", gap: 12 },
        tipDot: {
            width: 30,
            height: 30,
            borderRadius: 15,
            backgroundColor: c.tipDot,
            alignItems: "center",
            justifyContent: "center",
        },
        tipText: { fontSize: 15, color: c.muted, flexShrink: 1 },
        resultLine: { fontSize: 15, lineHeight: 21, color: c.text },

        pill: {
            marginTop: "auto",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            backgroundColor: c.primary,
            borderRadius: 999,
            paddingVertical: 16,
        },
        pillText: { fontSize: 16, fontWeight: "600", color: "#fff" },
    });