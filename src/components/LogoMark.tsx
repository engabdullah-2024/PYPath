import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

const C = { blue: '#2F6FDB', edge: '#1F4FA8', yel: '#FFD43B', ink: '#16213E' };

/**
 * PyPath logo mark: Coily's head inside a code tag, "< Coily />".
 * Same geometry as scripts/gen-icons.cjs (app icon and splash).
 */
export function LogoMark({ width = 120, ink = C.ink }: { width?: number; ink?: string }) {
  return (
    <Svg width={width} height={(width * 170) / 298} viewBox="0 0 298 170" accessibilityLabel="PyPath logo">
      <Path d="M62 42 L22 85 L62 128" stroke={ink} strokeWidth={19} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <G transform="translate(132 86) scale(1.42) translate(-132 -74)">
        <Ellipse cx={132} cy={78} rx={38} ry={33} fill={C.edge} />
        <Ellipse cx={132} cy={74} rx={38} ry={33} fill={C.blue} />
        <Ellipse cx={132} cy={88} rx={24} ry={14} fill={C.yel} />
        <Ellipse cx={116} cy={54} rx={9} ry={5} fill="#fff" opacity={0.25} />
        <Circle cx={118} cy={66} r={11} fill="#fff" />
        <Circle cx={146} cy={66} r={11} fill="#fff" />
        <Circle cx={121} cy={68} r={5.5} fill={C.ink} />
        <Circle cx={149} cy={68} r={5.5} fill={C.ink} />
        <Circle cx={123} cy={65} r={2} fill="#fff" />
        <Circle cx={151} cy={65} r={2} fill="#fff" />
        <Path d="M124 88q8 6 16 0" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      </G>
      <Path d="M207 132 L228 38" stroke={ink} strokeWidth={19} strokeLinecap="round" />
      <Path d="M244 42 L276 85 L244 128" stroke={ink} strokeWidth={19} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
