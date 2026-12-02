import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

export type Mood = 'idle' | 'happy' | 'sad' | 'cheer';

const C = { blue: '#2F6FDB', deep: '#1F4FA8', yel: '#FFD43B', ink: '#16213E', red: '#FF4D5E' };

function Eyes({ mood }: { mood: Mood }) {
  if (mood === 'happy' || mood === 'cheer') {
    const y = mood === 'cheer' ? 70 : 68;
    return <Path d={`M109 ${y}q9-${mood === 'cheer' ? 12 : 11} 18 0M137 ${y}q9-${mood === 'cheer' ? 12 : 11} 18 0`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />;
  }
  if (mood === 'sad') {
    return (
      <G>
        <Circle cx={118} cy={68} r={10} fill="#fff" />
        <Circle cx={146} cy={68} r={10} fill="#fff" />
        <Circle cx={118} cy={71} r={5} fill={C.ink} />
        <Circle cx={146} cy={71} r={5} fill={C.ink} />
        <Path d="M106 54l20 6M158 54l-20 6" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
        <Path d="M110 82q-4 9 0 12q4-3 0-12" fill="#7FB0FF" />
      </G>
    );
  }
  return (
    <G>
      <Circle cx={118} cy={66} r={11} fill="#fff" />
      <Circle cx={146} cy={66} r={11} fill="#fff" />
      <Circle cx={121} cy={68} r={5.5} fill={C.ink} />
      <Circle cx={149} cy={68} r={5.5} fill={C.ink} />
      <Circle cx={123} cy={65} r={2} fill="#fff" />
      <Circle cx={151} cy={65} r={2} fill="#fff" />
    </G>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  switch (mood) {
    case 'happy':
      return (
        <G>
          <Path d="M120 84q12 16 24 0z" fill={C.ink} />
          <Path d="M126 90q6 5 12 0" fill={C.red} />
        </G>
      );
    case 'cheer':
      return (
        <G>
          <Path d="M118 84q14 20 28 0z" fill={C.ink} />
          <Path d="M125 91q7 6 14 0" fill={C.red} />
        </G>
      );
    case 'sad':
      return <Path d="M124 93q8-7 16 0" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />;
    default:
      return (
        <G>
          <Path d="M124 88q8 6 16 0" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
          <Path d="M132 98v10l-5 6M132 108l5 6" stroke={C.red} strokeWidth={3} fill="none" strokeLinecap="round" />
        </G>
      );
  }
}

const SPARKLES: [number, number, number][] = [[40, 40, 1.1], [170, 30, 0.8], [178, 120, 1.1], [22, 110, 0.8]];

/** Coily, the PyPath snake. Same drawing as the approved brand sheet. */
export function Coily({ mood = 'idle', size = 120 }: { mood?: Mood; size?: number }) {
  const tilt = mood === 'sad' ? 'rotate(8 132 76)' : mood === 'cheer' ? 'translate(0 -6)' : undefined;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Ellipse cx={100} cy={184} rx={70} ry={9} fill="#0B1224" opacity={0.18} />
      <Path d="M40 172q-12-34 30-38h62q34 0 34 26t-34 18H64" stroke={C.deep} strokeWidth={30} fill="none" strokeLinecap="round" />
      <Path d="M40 166q-10-30 30-32h62q30 0 30 22t-30 16H64" stroke={C.blue} strokeWidth={26} fill="none" strokeLinecap="round" />
      <Path d="M50 160q-2-18 22-20h58q24 0 24 16" stroke={C.yel} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray="14 10" />
      <G transform={tilt}>
        <Path d="M150 140q14-40-6-60" stroke={C.blue} strokeWidth={26} fill="none" strokeLinecap="round" />
        <Ellipse cx={132} cy={74} rx={38} ry={33} fill={C.blue} />
        <Ellipse cx={132} cy={88} rx={24} ry={14} fill={C.yel} />
        <Ellipse cx={108} cy={84} rx={6} ry={4} fill="#FF8FA0" opacity={0.7} />
        <Ellipse cx={156} cy={84} rx={6} ry={4} fill="#FF8FA0" opacity={0.7} />
        <Eyes mood={mood} />
        <Mouth mood={mood} />
      </G>
      {mood === 'cheer' &&
        SPARKLES.map(([x, y, s], i) => (
          <Path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M0-10l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={C.yel} />
        ))}
    </Svg>
  );
}

/** Coily's head only, used for the app icon and small badges. */
export function CoilyHead({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="80 30 104 90">
      <Ellipse cx={132} cy={74} rx={38} ry={33} fill={C.blue} />
      <Ellipse cx={132} cy={88} rx={24} ry={14} fill={C.yel} />
      <Circle cx={118} cy={66} r={11} fill="#fff" />
      <Circle cx={146} cy={66} r={11} fill="#fff" />
      <Circle cx={121} cy={68} r={5.5} fill={C.ink} />
      <Circle cx={149} cy={68} r={5.5} fill={C.ink} />
      <Path d="M124 88q8 6 16 0" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
    </Svg>
  );
}
