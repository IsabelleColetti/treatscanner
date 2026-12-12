import { StyleSheet } from "react-native";
import type { Palette } from "../constants/theme";

export const createStyles = (c: Palette) =>
    StyleSheet.create({
        container: { flex: 1, backgroundColor: c.bg },
        content: { flexGrow: 1, paddingHorizontal: 20, gap: 16 },

        intro: { gap: 6, marginTop: 4, marginBottom: 4, paddingHorizontal: 4, alignItems: "flex-start" },
        titleRow: { flexDirection: "row", alignItems: "center", gap: 10, alignSelf: "stretch" },
        title: { flexShrink: 1, fontSize: 32, fontWeight: "800", color: c.text, letterSpacing: -0.6 },
        subtitle: { fontSize: 16, lineHeight: 22, color: c.muted },
        pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },

        card: { borderRadius: 24, padding: 18, gap: 14 },
        cardTitle: { fontSize: 18, fontWeight: "700", color: c.text },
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
        footnote: { fontSize: 12, lineHeight: 17, color: c.muted },
        linkText: { fontSize: 14, fontWeight: "600", color: c.tipIcon },

        chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
        chip: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            backgroundColor: c.tipDot,
            borderRadius: 999,
            paddingVertical: 6,
            paddingHorizontal: 12,
        },
        chipText: { fontSize: 14, color: c.tipIcon },
        chipFlagged: { backgroundColor: c.flagBg },
        chipTextFlagged: { color: c.flagText, fontWeight: "600" },

        allergenChip: {
            borderWidth: 1,
            borderColor: c.glassBorder,
            backgroundColor: c.chipBg,
            borderRadius: 999,
            paddingVertical: 7,
            paddingHorizontal: 14,
        },
        allergenChipOn: { backgroundColor: c.primary, borderColor: c.primary },
        allergenText: { fontSize: 14, color: c.text },
        allergenTextOn: { color: "#fff", fontWeight: "600" },

        toggleRow: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginTop: 4,
        },
        toggleText: { flex: 1, gap: 2 },

        warnRow: {
            flexDirection: "row",
            alignItems: "flex-start",
            gap: 10,
            padding: 10,
            borderRadius: 12,
        },
        warnRowFlagged: { backgroundColor: c.flagBg },
        warnIcon: { marginTop: 3 },
        warnText: { flex: 1, fontSize: 14, lineHeight: 20, color: c.muted },
        warnTextFlagged: { color: c.flagText, fontWeight: "600" },

        analysisRow: {
            flexDirection: "row",
            justifyContent: "space-between",
            gap: 12,
            paddingVertical: 2,
        },
        analysisName: { fontSize: 15, color: c.muted, flexShrink: 1 },
        analysisValue: { fontSize: 15, fontWeight: "600", color: c.text },

        reportHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
        aiTag: {
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            backgroundColor: c.tipDot,
            borderRadius: 999,
            paddingVertical: 3,
            paddingHorizontal: 9,
        },
        aiTagText: { fontSize: 12, fontWeight: "700", color: c.tipIcon },
        tiles: { flexDirection: "row", gap: 10 },
        tile: { flex: 1, alignItems: "center", borderRadius: 14, paddingVertical: 10, paddingHorizontal: 6 },
        tileValue: { fontSize: 24, fontWeight: "800" },
        tileLabel: { fontSize: 12, marginTop: 2, textAlign: "center" },
        summaryRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
        summaryIcon: { marginTop: 3 },
        summaryText: { flex: 1, fontSize: 15, lineHeight: 21, color: c.text },

        // Floating glass scan bar
        dockWrap: { position: "absolute", left: 16, right: 16 },
        dogWrap: { position: "absolute", left: 0, right: 0, alignItems: "center" },
        dock: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            borderRadius: 999,
            padding: 8,
            paddingRight: 20,
        },
        dockButton: {
            width: 54,
            height: 54,
            borderRadius: 27,
            backgroundColor: c.primary,
            alignItems: "center",
            justifyContent: "center",
        },
        dockText: { flex: 1, gap: 1 },
        dockTitle: { fontSize: 17, fontWeight: "700", color: c.text },
        dockHint: { fontSize: 13, color: c.muted },

    });
