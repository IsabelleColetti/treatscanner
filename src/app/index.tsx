import { useState } from "react";
import {Text, Pressable, StyleSheet, View, Alert} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

export default function App() {
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Camera access needed", "Enable camera access in Settings.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Treat Scanner</Text>
        <Text style={styles.subtitle}>Click the button and capture a photo of a treat package to analyze.</Text>

          <Pressable onPress={() => openCamera()}>
            <View style={styles.button}>
              <FontAwesome name="camera" size={32} color="white" />
            </View>
          </Pressable>
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: "center", gap: 16 },
  title: { fontSize: 32, fontWeight: "700" },
  subtitle: { fontSize: 16, color: "#666" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#8b7bba",
    width: 'fit-content',
    padding: '12px',
    borderRadius: '45px',
    alignItems: "center",
  },
  buttonPressed: { opacity: 0.7 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});