import Svg, { Circle, G, Path, Rect } from "react-native-svg";

// The app's mark: a treat bone with an AI sparkle. Same artwork as the app icon
// (scripts/icon/make-icons.py), drawn on a 120×120 grid.
export const SPARKLE_PATH = "M0,-13 C0,-3 3,0 13,0 C3,0 0,3 0,13 C0,3 -3,0 -13,0 C-3,0 0,-3 0,-13Z";

type Props = {
    size: number;
    boneColor: string;
    sparkleColor: string;
    /** Draws the rounded-square tile behind the mark, as on the app icon. */
    tileColor?: string;
};

export function SparkleBone({ size, boneColor, sparkleColor, tileColor }: Props) {
    return (
        <Svg width={size} height={size} viewBox="0 0 120 120">
            {tileColor && <Rect width={120} height={120} rx={27} fill={tileColor} />}
            <G transform="translate(60 60) scale(0.86) translate(-61 -56)">
                <G transform="rotate(-30 56 66)" fill={boneColor}>
                    <Rect x={32} y={58} width={48} height={16} />
                    <Circle cx={30} cy={57} r={11} />
                    <Circle cx={30} cy={75} r={11} />
                    <Circle cx={82} cy={57} r={11} />
                    <Circle cx={82} cy={75} r={11} />
                </G>
                <Path transform="translate(94 26)" d={SPARKLE_PATH} fill={sparkleColor} />
                <Path transform="translate(76 18) scale(0.45)" d={SPARKLE_PATH} fill={sparkleColor} />
            </G>
        </Svg>
    );
}

/** A lone four-point sparkle, used to mark AI-generated results. */
export function Sparkle({ size, color }: { size: number; color: string }) {
    return (
        <Svg width={size} height={size} viewBox="-14 -14 28 28">
            <Path d={SPARKLE_PATH} fill={color} />
        </Svg>
    );
}
