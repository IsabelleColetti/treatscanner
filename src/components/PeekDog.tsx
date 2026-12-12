import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";

export type DogMood = "idle" | "lick" | "happy" | "sad";

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedPath = Animated.createAnimatedComponent(Path);

// Warm tan pup. Drawn on a 100-wide grid; the head sits on the scan bar's top edge.
const C = {
  face: "#f3d7b5",
  ear: "#c98b5a",
  muzzle: "#fbeee0",
  dark: "#3a2a20",
  tongue: "#f08a8a",
  tear: "#8fb8e8",
  sparkle: "#7a67b8",
};
const SPARKLE = "M0,-7 C0,-2 2,0 7,0 C2,0 0,2 0,7 C0,2 -2,0 -7,0 C-2,0 0,-2 0,-7Z";

// Shows y 6–86 of the drawing: ear tips down to the chin.
const VIEWBOX = "0 6 100 80";
export const DOG_WIDTH = 120;
export const DOG_HEIGHT = (DOG_WIDTH * 80) / 100;
/** How far the chin tucks behind the scan bar, in screen points. */
export const DOG_TUCK = 6;

const loop = (duration: number, reverse = true) =>
    withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.quad) }), -1, reverse);

/**
 * The mascot, peeking over the scan bar. Moods: panting on the home screen, licking its lips
 * while the label is analyzed, happy when no allergens are found, sad when one is.
 * Render it behind the scan bar, and DogPaws in front of it.
 */
export function PeekDog({ mood }: { mood: DogMood }) {
  const reduceMotion = useReducedMotion();
  const pant = useSharedValue(0);
  const blink = useSharedValue(0);
  const lick = useSharedValue(0);
  const bob = useSharedValue(0);
  const twinkle = useSharedValue(0);
  const tear = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    pant.set(loop(320));
    lick.set(loop(700));
    twinkle.set(loop(900));
    tear.set(withRepeat(withTiming(1, { duration: 1800, easing: Easing.in(Easing.quad) }), -1, false));
    blink.set(
        withRepeat(
            withSequence(withDelay(2800, withTiming(1, { duration: 90 })), withTiming(0, { duration: 90 })),
            -1,
            false,
        ),
    );
  }, [reduceMotion, pant, lick, twinkle, tear, blink]);

  // Gentle bob while panting, a bounce when happy.
  useEffect(() => {
    if (reduceMotion) return;
    bob.set(0);
    if (mood === "idle") bob.set(loop(640));
    else if (mood === "happy") bob.set(loop(260));
  }, [mood, reduceMotion, bob]);

  const headStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: mood === "happy" ? -6 * bob.get() : 1.5 * bob.get() }],
  }));
  const tongueProps = useAnimatedProps(() => ({ cy: 73 + 2.5 * pant.get(), ry: 6 + 0.8 * pant.get() }));
  const lickProps = useAnimatedProps(() => ({ cx: 45 + 11 * lick.get(), cy: 70 - 4 * lick.get() }));
  const eyeProps = useAnimatedProps(() => ({ ry: 3.2 * (1 - 0.9 * blink.get()) }));
  const sparkleProps = useAnimatedProps(() => ({ opacity: 0.35 + 0.65 * twinkle.get() }));
  const tearProps = useAnimatedProps(() => {
    const t = tear.get();
    return { cy: 59 + 10 * t, opacity: t < 0.2 ? t * 5 : 1 - (t - 0.2) / 0.8 };
  });

  const earRot = { idle: 18, lick: 18, happy: 6, sad: 38 }[mood];
  const earY = { idle: 34, lick: 34, happy: 28, sad: 40 }[mood];

  return (
      <View style={styles.box} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Animated.View style={headStyle}>
          <Svg width={DOG_WIDTH} height={DOG_HEIGHT} viewBox={VIEWBOX}>
            <G transform={mood === "sad" ? "translate(0 2)" : undefined}>
              <Ellipse cx={27} cy={earY + 14} rx={9} ry={18} transform={`rotate(${earRot} 27 ${earY})`} fill={C.ear} />
              <Ellipse cx={73} cy={earY + 14} rx={9} ry={18} transform={`rotate(${-earRot} 73 ${earY})`} fill={C.ear} />
              <Circle cx={50} cy={56} r={26} fill={C.face} />
              <Ellipse cx={50} cy={66} rx={13} ry={9} fill={C.muzzle} />
              <Ellipse cx={50} cy={60.5} rx={4.6} ry={3.3} fill={C.dark} />

              {mood === "happy" && (
                  <>
                    <Path d="M36,52 Q40,47 44,52 M56,52 Q60,47 64,52" fill="none" stroke={C.dark} strokeWidth={2.4} strokeLinecap="round" />
                    <Path d="M42,66 Q50,80 58,66 Z" fill={C.dark} />
                    <Ellipse cx={50} cy={73} rx={3.6} ry={3} fill={C.tongue} />
                  </>
              )}
              {mood === "sad" && (
                  <>
                    <Circle cx={40} cy={53} r={3} fill={C.dark} />
                    <Circle cx={60} cy={53} r={3} fill={C.dark} />
                    <Path d="M34,48 L44,44 M66,48 L56,44" stroke={C.dark} strokeWidth={2} strokeLinecap="round" />
                    <Path d="M44,71 Q50,66 56,71" fill="none" stroke={C.dark} strokeWidth={2} strokeLinecap="round" />
                  </>
              )}
              {(mood === "idle" || mood === "lick") && (
                  <>
                    <AnimatedEllipse cx={40} cy={51} rx={3.2} ry={3.2} fill={C.dark} animatedProps={eyeProps} />
                    <AnimatedEllipse cx={60} cy={51} rx={3.2} ry={3.2} fill={C.dark} animatedProps={eyeProps} />
                  </>
              )}
              {mood === "idle" && (
                  <>
                    <Path d="M43,67 Q50,75 57,67 Z" fill={C.dark} />
                    <AnimatedEllipse cx={50} cy={73} rx={4.4} ry={6} fill={C.tongue} animatedProps={tongueProps} />
                  </>
              )}
              {mood === "lick" && (
                  <>
                    <Path d="M43,68 Q50,72 57,68" fill="none" stroke={C.dark} strokeWidth={2} strokeLinecap="round" />
                    <AnimatedEllipse cx={56} cy={69} rx={3.4} ry={4.4} fill={C.tongue} animatedProps={lickProps} />
                  </>
              )}
            </G>
            {mood === "sad" && (
                <AnimatedEllipse cx={62} cy={59} rx={1.8} ry={2.6} fill={C.tear} animatedProps={tearProps} />
            )}
            {mood === "happy" && (
                <>
                  <AnimatedPath transform="translate(86 24)" d={SPARKLE} fill={C.sparkle} animatedProps={sparkleProps} />
                  <AnimatedPath transform="translate(14 28) scale(0.7)" d={SPARKLE} fill={C.sparkle} animatedProps={sparkleProps} />
                </>
            )}
          </Svg>
        </Animated.View>
      </View>
  );
}

/** The pup's front paws, resting on the scan bar's top edge. Render it in front of the bar. */
export function DogPaws() {
  return (
      <View style={styles.box} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Svg width={DOG_WIDTH} height={DOG_HEIGHT} viewBox={VIEWBOX}>
          <Ellipse cx={36} cy={82} rx={8} ry={5} fill={C.face} />
          <Ellipse cx={64} cy={82} rx={8} ry={5} fill={C.face} />
          <Path d="M33,80.5 L33,83.5 M36,80 L36,84 M39,80.5 L39,83.5 M61,80.5 L61,83.5 M64,80 L64,84 M67,80.5 L67,83.5" stroke={C.ear} strokeWidth={0.9} strokeLinecap="round" />
        </Svg>
      </View>
  );
}

const styles = StyleSheet.create({
  box: { width: DOG_WIDTH, height: DOG_HEIGHT, alignSelf: "center" },
});
