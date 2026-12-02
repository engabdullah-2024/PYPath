import Svg, { Circle, Path, Rect } from 'react-native-svg';

type P = { size?: number; color?: string };

export function Flame({ size = 22, color = '#FF9F1C' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2c1 3.5 5.5 6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4.2 2.6-5.4.3 1.6 1 2.6 2.1 3.1C10.6 7.6 11.2 4.7 12 2z" fill={color} />
      <Path d="M12 12.5c.6 1.6 2.6 2.6 2.6 4.6a2.6 2.6 0 0 1-5.2 0c0-1.4.9-2.4 1.5-3 .2.7.6 1.1 1 1.3.1-1.1 0-2 .1-2.9z" fill="#FFD43B" />
    </Svg>
  );
}

export function Gem({ size = 22, color = '#2F6FDB' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6 3h12l4 6-10 12L2 9z" fill={color} />
      <Path d="M2 9h20L12 21z" fill="#000" opacity={0.18} />
      <Path d="M8 3l-2 6 6 12 6-12-2-6" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.4} fill="none" strokeLinejoin="round" />
    </Svg>
  );
}

export function Heart({ size = 22, color = '#FF4D5E' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 21s-8.5-5.2-8.5-11.2A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 8.5 3.2C20.5 15.8 12 21 12 21z" fill={color} />
      <Path d="M7.2 7.6a2.4 2.4 0 0 0-1.6 2.6" stroke="#fff" strokeOpacity={0.7} strokeWidth={1.8} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function Lock({ size = 24, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10" stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <Rect x={4.5} y={10} width={15} height={11} rx={3} fill={color} />
      <Circle cx={12} cy={15.5} r={1.7} fill="#fff" opacity={0.8} />
    </Svg>
  );
}

export function Check({ size = 24, color = '#16213E', weight = 3.4 }: P & { weight?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4.5 12.5l5 5L19.5 7" stroke={color} strokeWidth={weight} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Star({ size = 26, color = '#fff' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" fill={color} strokeLinejoin="round" />
    </Svg>
  );
}

export function Close({ size = 22, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

export function Play({ size = 18, color = '#fff' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" fill={color} />
    </Svg>
  );
}

export function Cross({ size = 24, color = '#fff' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke={color} strokeWidth={3.4} strokeLinecap="round" />
    </Svg>
  );
}

export function PathIcon({ size = 26, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={7} cy={5} r={3} fill={color} />
      <Circle cx={17} cy={12} r={3} fill={color} />
      <Circle cx={7} cy={19} r={3} fill={color} />
      <Path d="M9.5 6.5l5 4M14.5 13.5l-5 4" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}

export function UserIcon({ size = 26, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={8} r={4.2} fill={color} />
      <Path d="M3.8 21a8.2 8.2 0 0 1 16.4 0z" fill={color} />
    </Svg>
  );
}

export function CodeIcon({ size = 26, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16" stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Mail({ size = 22, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={3} y={5} width={18} height={14} rx={3} stroke={color} strokeWidth={2.2} fill="none" />
      <Path d="M4 7l8 6 8-6" stroke={color} strokeWidth={2.2} fill="none" strokeLinejoin="round" />
    </Svg>
  );
}

export function Chat({ size = 22, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z" stroke={color} strokeWidth={2.2} fill="none" strokeLinejoin="round" />
    </Svg>
  );
}

export function Globe({ size = 22, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2.2} fill="none" />
      <Path d="M3 12h18M12 3c2.6 2.8 3.6 5.8 3.6 9S14.6 18.2 12 21c-2.6-2.8-3.6-5.8-3.6-9S9.4 5.8 12 3z" stroke={color} strokeWidth={2} fill="none" />
    </Svg>
  );
}

export function Briefcase({ size = 22, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={3} y={7} width={18} height={13} rx={3} stroke={color} strokeWidth={2.2} fill="none" />
      <Path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18" stroke={color} strokeWidth={2.2} fill="none" />
    </Svg>
  );
}

export function AtSign({ size = 22, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={3.6} stroke={color} strokeWidth={2.2} fill="none" />
      <Path d="M15.6 9v4.2a2.4 2.4 0 0 0 4.8 0V12a8.4 8.4 0 1 0-3.4 6.8" stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export function Branch({ size = 22, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={6} cy={5} r={2.4} stroke={color} strokeWidth={2.2} fill="none" />
      <Circle cx={6} cy={19} r={2.4} stroke={color} strokeWidth={2.2} fill="none" />
      <Circle cx={18} cy={7} r={2.4} stroke={color} strokeWidth={2.2} fill="none" />
      <Path d="M6 7.4v9.2M18 9.4c0 4-5 4-11 7" stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export function Bolt({ size = 22, color = '#FFD43B' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M13.5 2L4.5 13.5h6L9.5 22l9-11.5h-6z" fill={color} strokeLinejoin="round" />
    </Svg>
  );
}

export function Target({ size = 22, color = '#22C55E' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2.4} fill="none" />
      <Circle cx={12} cy={12} r={4.5} stroke={color} strokeWidth={2.4} fill="none" />
      <Circle cx={12} cy={12} r={1.4} fill={color} />
    </Svg>
  );
}

export function Gear({ size = 24, color = '#6B7590', hole = '#fff' }: P & { hole?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M10.3 2.5h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.5.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9-2.6-.5v-3.4l2.6-.5.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8z"
        fill={color}
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={12} r={3.4} fill={hole} />
    </Svg>
  );
}

export function Back({ size = 24, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M15 5l-7 7 7 7" stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Sun({ size = 22, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={4.5} fill={color} />
      <Path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}

export function Moon({ size = 22, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill={color} />
    </Svg>
  );
}

export function Phone({ size = 22, color = '#6B7590' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={6} y={2.5} width={12} height={19} rx={3} stroke={color} strokeWidth={2.2} fill="none" />
      <Path d="M10.5 18h3" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}
