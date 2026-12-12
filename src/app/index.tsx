import { useMemo, useRef, useState, type ComponentRef } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
  Switch,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FontAwesome5 } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { extractTextFromImage } from "expo-text-extractor";
import { COLORS } from "../constants/theme";
import { COMMON_ALLERGENS, MORE_ALLERGENS } from "../constants/allergens";
import type { LabelData } from "../constants/types";
import { usePreferences } from "../hooks/usePreferences";
import { analyzeLabel } from "../services/analyzeLabel";
import { Glass } from "../components/Glass";
import { DOG_HEIGHT, DOG_TUCK, DogPaws, PeekDog, type DogMood } from "../components/PeekDog";
import { Sparkle, SparkleBone } from "../components/SparkleBone";
import { createStyles } from "../styles/styles";
import { haptics } from "../utils/haptics";
import { checkFat, describeFat, LOW_FAT_MAX } from "../utils/fatCheck";

type Tone = "good" | "flag" | "neutral";

/** Height of the floating scan bar: its 54-point button plus 8 points of padding above and below. */
const DOCK_HEIGHT = 70;

type Status = "idle" | "scanning" | "analyzing" | "done";

const TIPS = [
  { icon: "sun", text: "Use good lighting" },
  { icon: "expand", text: "Fill the frame with the label" },
  { icon: "hand-paper", text: "Hold steady and keep it flat" },
] as const;

export default function Index() {
  const scheme = useColorScheme();
  const colors = COLORS[scheme === "dark" ? "dark" : "light"];
  const styles = useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const dockBottom = Math.max(insets.bottom, 16);
  // The pup sits on the scan bar, chin tucked behind its top edge.
  const dogBottom = dockBottom + DOCK_HEIGHT - DOG_TUCK;

  const { allergens: selected, lowFat, toggleAllergen, setLowFat } = usePreferences();
  const [showMore, setShowMore] = useState(false);

  const [status, setStatus] = useState<Status>("idle");
  const [label, setLabel] = useState<LabelData | null>(null);
  const busy = status === "scanning" || status === "analyzing";

  const visibleAllergens = showMore
      ? [...COMMON_ALLERGENS, ...MORE_ALLERGENS]
      : [...COMMON_ALLERGENS, ...MORE_ALLERGENS.filter((a) => selected.includes(a))];

  const flagged = label?.ingredients.filter((i) => i.allergens.length > 0) ?? [];
  const ingredientHits = Array.from(new Set(flagged.flatMap((i) => i.allergens)));
  const warningHits = Array.from(new Set((label?.warnings ?? []).flatMap((w) => w.allergens)));
  const anyHit = ingredientHits.length > 0 || warningHits.length > 0;
  const mood: DogMood = busy ? "lick" : status === "done" && label ? (anyHit ? "sad" : "happy") : "idle";
  const fatResult = label && lowFat ? checkFat(label.guaranteedAnalysis) : null;
  const fat = fatResult ? describeFat(fatResult) : null;

  const allHits = Array.from(new Set([...ingredientHits, ...warningHits]));
  const tiles: { value: string; label: string; tone: Tone }[] = [];
  if (label) {
    if (selected.length > 0) {
      tiles.push({
        value: String(allHits.length),
        label: allHits.length === 1 ? "possible allergen" : "possible allergens",
        tone: allHits.length > 0 ? "flag" : "good",
      });
    }
    if (fatResult) {
      const known = fatResult.fatDryMatter !== undefined;
      tiles.push({
        value: known ? `${Math.round(fatResult.fatDryMatter as number)}%` : "?",
        label: "fat (dry matter)",
        tone:
            fatResult.status === "low"
                ? "good"
                : fatResult.status === "moderate" || fatResult.status === "high"
                    ? "flag"
                    : "neutral",
      });
    }
    tiles.push({
      value: String(label.ingredients.length),
      label: label.ingredients.length === 1 ? "ingredient" : "ingredients",
      tone: "neutral",
    });
  }
  const toneStyle = (tone: Tone) =>
      tone === "good"
          ? { bg: colors.goodBg, fg: colors.goodText }
          : tone === "flag"
              ? { bg: colors.flagBg, fg: colors.flagText }
              : { bg: colors.tipDot, fg: colors.tipIcon };

  const allergenSummary =
      selected.length === 0
          ? null
          : anyHit
              ? [
                ingredientHits.length > 0 && `In the ingredients: ${ingredientHits.join(", ")}.`,
                warningHits.length > 0 && `The label warns it may contain: ${warningHits.join(", ")}.`,
              ]
                  .filter(Boolean)
                  .join(" ")
              : `Nothing matched ${selected.join(", ")}.`;

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  // From the Treat report, tapping the pup returns home to change allergens or the fat check.
  const goHome = () => {
    haptics.tap();
    setStatus("idle");
    setLabel(null);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const openCamera = async () => {
    const { status: perm } = await ImagePicker.requestCameraPermissionsAsync();
    if (perm !== "granted") {
      Alert.alert("Camera access needed", "Enable camera access in Settings.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 1,
    });
    if (result.canceled) return;

    setStatus("scanning");
    try {
      const lines = await extractTextFromImage(result.assets[0].uri);
      setStatus("analyzing");
      const data = await analyzeLabel(lines, selected);
      setLabel(data);
      // Buzz with the pup's mood: a warning if any allergen matched, otherwise success.
      const flagged =
          data.ingredients.some((i) => i.allergens.length > 0) ||
          data.warnings.some((w) => w.allergens.length > 0);
      if (flagged) haptics.warning();
      else haptics.success();
      setStatus("done");
    } catch {
      haptics.error();
      Alert.alert("Couldn't read that label", "Check your connection and try again with better lighting.");
      setStatus("idle");
    }
  };

  return (
      <View style={styles.container}>
        <ScrollView
            ref={scrollRef}
            contentContainerStyle={[
              styles.content,
              {
                paddingTop: insets.top + 12,
                paddingBottom: dogBottom + DOG_HEIGHT + 16,
                paddingLeft: insets.left + 20,
                paddingRight: insets.right + 20,
              },
            ]}
            scrollIndicatorInsets={{ top: insets.top, bottom: dockBottom + DOCK_HEIGHT }}
        >
          {status !== "done" && (
              <>
                <View style={styles.intro}>
                  <View style={styles.titleRow}>
                    <Text
                        style={styles.title}
                        accessibilityRole="header"
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.8}
                    >
                      Can I have this one?
                    </Text>
                    <FontAwesome5 name="paw" size={24} color={colors.paw} />
                  </View>
                  <Text style={styles.subtitle}>Scan the label and we'll sniff out allergens and fat.</Text>
                </View>

<Glass style={styles.card} fallbackColor={colors.glass} borderColor={colors.glassBorder}>
                  <Text style={styles.cardTitle}>Watching for</Text>
                  <Text style={styles.tipText}>
                    Pick any allergens your pet avoids. AI flags matching ingredients and "may contain" warnings.
                  </Text>
                  <View style={styles.chips}>
                    {visibleAllergens.map((name) => {
                      const on = selected.includes(name);
                      return (
                          <Pressable
                              key={name}
                              onPress={() => {
                                haptics.select();
                                toggleAllergen(name);
                              }}
                              accessibilityRole="checkbox"
                              accessibilityState={{ checked: on }}
                              style={[styles.allergenChip, on && styles.allergenChipOn]}
                          >
                            <Text style={[styles.allergenText, on && styles.allergenTextOn]}>{name}</Text>
                          </Pressable>
                      );
                    })}
                  </View>
                  <Pressable onPress={() => setShowMore((v) => !v)} accessibilityRole="button">
                    <Text style={styles.linkText}>{showMore ? "Show fewer" : "Show more allergens"}</Text>
                  </Pressable>

                  <View style={styles.toggleRow}>
                    <View style={styles.toggleText}>
                      <Text style={styles.cardTitle}>Check for low fat</Text>
                      <Text style={styles.tipText}>Estimates fat on a dry-matter basis from the label.</Text>
                    </View>
                    <Switch
                        value={lowFat}
                        onValueChange={(v) => {
                          haptics.select();
                          setLowFat(v);
                        }}
                        trackColor={{ true: colors.primary }}
                        accessibilityLabel="Check for low fat"
                    />
                  </View>
                </Glass>

                <Glass style={styles.card} fallbackColor={colors.glass} borderColor={colors.glassBorder}>
                  <Text style={styles.cardTitle}>For best results</Text>
                  {TIPS.map((tip) => (
                      <View key={tip.text} style={styles.tipRow}>
                        <View style={styles.tipDot}>
                          <FontAwesome5 name={tip.icon} size={13} color={colors.tipIcon} />
                        </View>
                        <Text style={styles.tipText}>{tip.text}</Text>
                      </View>
                  ))}
                </Glass>
              </>
          )}

          {status === "done" && label && (
              <>
                <Glass
                    style={styles.card}
                    fallbackColor={anyHit ? colors.flagBg : colors.glass}
                    borderColor={colors.glassBorder}
                    tint={anyHit ? colors.flagTint : undefined}
                >
                  <View style={styles.reportHeader}>
                    <Text style={styles.cardTitle}>Treat report</Text>
                    <View style={styles.aiTag}>
                      <Sparkle size={11} color={colors.tipIcon} />
                      <Text style={styles.aiTagText}>AI</Text>
                    </View>
                  </View>

                  <View style={styles.tiles}>
                    {tiles.map((t) => {
                      const c = toneStyle(t.tone);
                      return (
                          <View
                              key={t.label}
                              style={[styles.tile, { backgroundColor: c.bg }]}
                              accessible
                              accessibilityLabel={`${t.value} ${t.label}`}
                          >
                            <Text style={[styles.tileValue, { color: c.fg }]}>{t.value}</Text>
                            <Text style={[styles.tileLabel, { color: c.fg }]}>{t.label}</Text>
                          </View>
                      );
                    })}
                  </View>

                  {allergenSummary && (
                      <View style={styles.summaryRow}>
                        <FontAwesome5
                            name={anyHit ? "exclamation-triangle" : "check-circle"}
                            size={14}
                            color={anyHit ? colors.flagText : colors.goodText}
                            style={styles.summaryIcon}
                        />
                        <Text style={styles.summaryText}>{allergenSummary}</Text>
                      </View>
                  )}

                  {fat && (
                      <View style={styles.summaryRow}>
                        <FontAwesome5
                            name={fat.good ? "check-circle" : "info-circle"}
                            size={14}
                            color={fat.good ? colors.goodText : colors.tipIcon}
                            style={styles.summaryIcon}
                        />
                        <Text style={styles.summaryText}>
                          {fat.title}. {fat.detail}
                        </Text>
                      </View>
                  )}

                  <Text style={styles.footnote}>
                    AI can miss things, so check the package to confirm.
                    {fat ? ` Vets generally call under ${LOW_FAT_MAX}% fat (dry matter) "low fat". If your pet needs a low-fat diet, ask your vet.` : ""}
                  </Text>
                </Glass>

                {label.ingredients.length > 0 && (
                    <Glass style={styles.card} fallbackColor={colors.glass} borderColor={colors.glassBorder}>
                      <Text style={styles.cardTitle}>Ingredients</Text>
                      <View style={styles.chips}>
                        {label.ingredients.map((item, i) => {
                          const isFlagged = item.allergens.length > 0;
                          return (
                              <View
                                  key={`${item.name}-${i}`}
                                  style={[styles.chip, isFlagged && styles.chipFlagged]}
                              >
                                {isFlagged && (
                                    <FontAwesome5 name="exclamation-triangle" size={11} color={colors.flagText} />
                                )}
                                <Text style={[styles.chipText, isFlagged && styles.chipTextFlagged]}>
                                  {item.name}
                                  {isFlagged ? ` · ${item.allergens.join(", ")}` : ""}
                                </Text>
                              </View>
                          );
                        })}
                      </View>
                    </Glass>
                )}

                {label.warnings.length > 0 && (
                    <Glass style={styles.card} fallbackColor={colors.glass} borderColor={colors.glassBorder}>
                      <Text style={styles.cardTitle}>Label warnings</Text>
                      {label.warnings.map((w, i) => {
                        const hit = w.allergens.length > 0;
                        return (
                            <View
                                key={`${w.statement}-${i}`}
                                style={[styles.warnRow, hit && styles.warnRowFlagged]}
                            >
                              <FontAwesome5
                                  name={hit ? "exclamation-triangle" : "info-circle"}
                                  size={13}
                                  color={hit ? colors.flagText : colors.muted}
                                  style={styles.warnIcon}
                              />
                              <Text style={[styles.warnText, hit && styles.warnTextFlagged]}>
                                {w.statement}
                                {hit ? ` (${w.allergens.join(", ")})` : ""}
                              </Text>
                            </View>
                        );
                      })}
                    </Glass>
                )}

                {label.guaranteedAnalysis.length > 0 && (
                    <Glass style={styles.card} fallbackColor={colors.glass} borderColor={colors.glassBorder}>
                      <Text style={styles.cardTitle}>Guaranteed analysis</Text>
                      {label.guaranteedAnalysis.map((row, i) => (
                          <View key={`${row.nutrient}-${i}`} style={styles.analysisRow}>
                            <Text style={styles.analysisName}>{row.nutrient}</Text>
                            <Text style={styles.analysisValue}>{row.value}</Text>
                          </View>
                      ))}
                    </Glass>
                )}

                {label.ingredients.length === 0 &&
                    label.guaranteedAnalysis.length === 0 &&
                    label.warnings.length === 0 && (
                        <Glass style={styles.card} fallbackColor={colors.glass} borderColor={colors.glassBorder}>
                          <Text style={styles.tipText}>
                            Couldn't find an ingredient list or guaranteed analysis. Try another photo.
                          </Text>
                        </Glass>
                    )}

              </>
          )}
        </ScrollView>

        <View style={[styles.dogWrap, { bottom: dogBottom }]} pointerEvents="box-none">
          <Pressable
              onPress={goHome}
              disabled={status !== "done"}
              accessible={status === "done"}
              accessibilityRole="button"
              accessibilityLabel="Back to your allergen settings"
              hitSlop={8}
          >
            <PeekDog mood={mood} />
          </Pressable>
        </View>

        <View style={[styles.dockWrap, { bottom: dockBottom }]}>
          <Pressable
              onPress={() => {
                haptics.tap();
                openCamera();
              }}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel={status === "done" ? "Scan another treat" : "Scan a treat"}
              style={({ pressed }) => pressed && styles.pressed}
          >
            <Glass style={styles.dock} fallbackColor={colors.glass} borderColor={colors.glassBorder} interactive>
              <View style={styles.dockButton}>
                {busy ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <SparkleBone size={42} boneColor="#fdf1de" sparkleColor={colors.accent} />
                )}
              </View>
              <View style={styles.dockText}>
                <Text style={styles.dockTitle}>
                  {status === "scanning"
                      ? "Reading label…"
                      : status === "analyzing"
                          ? "AI is checking it…"
                          : status === "done"
                              ? "Scan another treat"
                              : "Scan a treat"}
                </Text>
                <Text style={styles.dockHint}>
                  {busy
                      ? "This takes a few seconds"
                      : status === "done"
                          ? "Tap the pup to edit your allergens"
                          : "Point at the ingredient label"}
                </Text>
              </View>
            </Glass>
          </Pressable>
        </View>

        <View style={[styles.dogWrap, { bottom: dogBottom }]} pointerEvents="none">
          <DogPaws />
        </View>
      </View>
  );
}