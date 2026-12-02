import { Text, type StyleProp, type TextStyle } from 'react-native';
import { font, useTheme } from '../theme';

/** Renders text where `backticked` words show as inline code. */
export function RichText({ children, style }: { children: string; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  const parts = children.split(/(`[^`]+`)/g);
  return (
    <Text style={style}>
      {parts.map((p, i) =>
        p.startsWith('`') && p.endsWith('`') && p.length > 2 ? (
          <Text key={i} style={{ fontFamily: font.monoBold, color: t.primary, backgroundColor: t.dark ? '#22386B' : '#E5EEFC' }}>
            {` ${p.slice(1, -1)} `}
          </Text>
        ) : (
          <Text key={i}>{p}</Text>
        ),
      )}
    </Text>
  );
}
