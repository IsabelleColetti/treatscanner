import { useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome5 } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { extractTextFromImage, isSupported } from "expo-text-extractor";
import { COLORS } from "@/constants/theme";
import { Status } from "@/constants/types";
import { createStyles } from "@/styles/styles";
import { analyzeLabel, type LabelData } from "../services/analyzeLabel";

const TIPS = [
  { icon: "sun", text: "Use good lighting" },
  { icon: "expand", text: "Fill the frame with the label" },
  { icon: "hand-paper", text: "Hold steady and keep it flat" },
] as const;

export default function App() {
  const scheme = useColorScheme();
  const colors = COLORS[scheme === "dark" ? "dark" : "light"];
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [status, setStatus] = useState<Status>("idle");
  const [label, setLabel] = useState<LabelData | null>(null);
  const busy = status === "scanning" || status === "analyzing";

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Camera access needed", "Enable camera access in Settings.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (result.canceled) {
      return;
    }

    if (!isSupported) {
      Alert.alert("Text extraction isn't supported on this device");
      return;
    }

    setStatus("scanning");
    try {
      const lines = await extractTextFromImage(result.assets[0].uri);
      setStatus("analyzing");
      try {
        setLabel(await analyzeLabel(lines));
      } catch {
        console.error("Offline or error");
      }
      setStatus("done");
    } catch {
      Alert.alert("Couldn't read that photo", "Try again with better lighting.");
      setStatus("idle");
    }

  };

  return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <View style={styles.logo}>
              <FontAwesome5 name="paw" size={20} color={colors.logoFg} />
            </View>
            <Text style={styles.title}>Treat Scanner</Text>
          </View>

          {status !== "done" && (
              <>
                <Text style={styles.subtitle}>
                  Snap a photo of a treat package and we'll read the label for you.
                </Text>

                <View style={styles.scanArea}>
                  <View style={styles.ring}>
                    <Pressable
                        onPress={openCamera}
                        disabled={busy}
                        accessibilityRole="button"
                        accessibilityLabel="Scan a treat"
                        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
                    >
                      {busy ? <ActivityIndicator color="#fff" size="large" /> : <FontAwesome5 name="camera" size={30} color="#fff" />}
                    </Pressable>
                  </View>
                  <Text style={styles.scanLabel}>
                    {status === "scanning" ? "Reading label…" : status === "analyzing" ? "Finding ingredients…" : "Scan a treat"}
                  </Text>
                  {status === "idle" && <Text style={styles.hint}>Point at the ingredient label</Text>}
                </View>

                <View style={styles.card}>
                  <Text style={styles.cardTitle}>For best results</Text>
                  {TIPS.map((tip) => (
                      <View key={tip.text} style={styles.tipRow}>
                        <View style={styles.tipDot}>
                          <FontAwesome5 name={tip.icon} size={13} color={colors.tipIcon} />
                        </View>
                        <Text style={styles.tipText}>{tip.text}</Text>
                      </View>
                  ))}
                </View>
              </>
          )}

          {status === "done" && label && (
              <>
                {label.ingredients.length > 0 && (
                    <View style={styles.card}>
                      <Text style={styles.cardTitle}>Ingredients</Text>
                      <View style={styles.chips}>
                        {label.ingredients.map((item, i) => (
                            <View key={`${item}-${i}`} style={styles.chip}>
                              <Text style={styles.chipText}>{item}</Text>
                            </View>
                        ))}
                      </View>
                    </View>
                )}

                {label.guaranteedAnalysis.length > 0 && (
                    <View style={styles.card}>
                      <Text style={styles.cardTitle}>Guaranteed analysis</Text>
                      {label.guaranteedAnalysis.map((row, i) => (
                          <View key={`${row.nutrient}-${i}`} style={styles.analysisRow}>
                            <Text style={styles.analysisName}>{row.nutrient}</Text>
                            <Text style={styles.analysisValue}>{row.value}</Text>
                          </View>
                      ))}
                    </View>
                )}

                {label.ingredients.length === 0 && label.guaranteedAnalysis.length === 0 && (
                    <View style={styles.card}>
                      <Text style={styles.tipText}>
                        Couldn't find an ingredient list or guaranteed analysis. Try another photo.
                      </Text>
                    </View>
                )}

                <Pressable
                    onPress={openCamera}
                    style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
                >
                  <FontAwesome5 name="camera" size={16} color="#fff" />
                  <Text style={styles.pillText}>Scan another treat</Text>
                </Pressable>
              </>
          )}
        </ScrollView>
      </SafeAreaView>
  );
}