import { StyleSheet, Text, View } from 'react-native';
import { font, useTheme } from '../theme';
import { Flame, Gem, Heart } from './Icons';

export function StatPill({ kind, value, size = 'md' }: { kind: 'streak' | 'xp' | 'hearts'; value: number; size?: 'sm' | 'md' }) {
  const t = useTheme();
  const s = size === 'sm' ? 18 : 22;
  const color = kind === 'streak' ? t.streak : kind === 'xp' ? t.primary : t.danger;
  const label = kind === 'streak' ? `${value} day streak` : kind === 'xp' ? `${value} XP` : `${value} hearts`;
  return (
    <View style={styles.pill} accessibilityLabel={label}>
      {kind === 'streak' ? <Flame size={s} color={value > 0 ? t.streak : t.lineShadow} /> : kind === 'xp' ? <Gem size={s} color={t.primary} /> : <Heart size={s} color={t.danger} />}
      <Text style={[styles.val, { color: kind === 'streak' && value === 0 ? t.muted : color, fontSize: size === 'sm' ? 15 : 17 }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  val: { fontFamily: font.black, fontVariant: ['tabular-nums'] },
});
