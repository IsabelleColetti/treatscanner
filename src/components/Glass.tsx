import type { ReactNode } from "react";
import { View, type ColorValue, type StyleProp, type ViewStyle } from "react-native";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";

const HAS_LIQUID_GLASS = isLiquidGlassAvailable();

type Props = {
  style?: StyleProp<ViewStyle>;
  fallbackColor: string;
  borderColor: string;
  tint?: ColorValue;
  interactive?: boolean;
  children?: ReactNode;
};

// Apple's liquid glass on iOS 26+, with a translucent panel everywhere else.
export function Glass({ style, fallbackColor, borderColor, tint, interactive, children }: Props) {
  if (HAS_LIQUID_GLASS) {
    return (
        <GlassView glassEffectStyle="regular" tintColor={tint} isInteractive={interactive} style={style}>
          {children}
        </GlassView>
    );
  }
  return <View style={[{ backgroundColor: fallbackColor, borderWidth: 1, borderColor }, style]}>{children}</View>;
}
