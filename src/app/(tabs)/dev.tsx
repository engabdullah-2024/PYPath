import { Image } from 'expo-image';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AtSign, Branch, Briefcase, Chat, Globe, Mail } from '../../components/Icons';
import { font, useTheme } from '../../theme';

// Public info from engabdalla.dev
const DEV = {
  name: 'Abdalla Ali',
  role: 'Full-stack developer. Co-founder and CTO of TTMCHANGE.',
  location: 'Mogadishu, Somalia',
  bio: 'Abdalla Ali is a full-stack software developer based in Mogadishu, Somalia, and the co-founder and CTO of TTMCHANGE, a software company building SaaS products and websites for education, healthcare and non-profit organizations.',
  quote: 'Good software works for the people who use it every day. In their own language.',
  stats: [
    { value: '5+', label: 'Live websites' },
    { value: '5', label: 'Clients' },
    { value: '4', label: 'Person team led' },
    { value: '2023', label: 'Started coding' },
  ],
  education: [
    { title: "Bachelor's in Software Engineering", place: 'Hormuud University', when: '2026 to present' },
    { title: 'Full-Stack Web Development', place: 'Rise Academy', when: '2024' },
    { title: 'Secondary School Education', place: 'Alfurqan Modern School', when: 'Graduated 2025' },
  ],
  skills: [
    { group: 'Frontend', items: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'shadcn/ui', 'Framer Motion'] },
    { group: 'Backend', items: ['Node.js', 'Express', 'REST APIs', 'Socket.io', 'NextAuth', 'Clerk', 'JWT'] },
    { group: 'Database', items: ['MongoDB', 'PostgreSQL', 'Prisma ORM'] },
    { group: 'Design', items: ['Figma', 'UI design', 'UX design'] },
    { group: 'DevOps & tools', items: ['Git', 'GitHub', 'Vercel', 'Linux VPS', 'Nginx'] },
  ],
  projects: [
    { name: 'TTMCHANGE', url: 'https://ttmc.website', desc: 'My software company. Websites, apps and systems for education, healthcare and non-profits in Mogadishu.' },
    { name: 'Nidaamiye', url: 'https://nidaamiye.online', desc: 'One app for students to track salah, Quran, courses, training and habits, with a streak for each.' },
    { name: 'Tacliin Online', url: 'https://tacliin.online', desc: 'Islamic studies platform with class sign-up and teacher assignment, in Somali, Arabic and English.' },
    { name: 'RTVTI', url: 'https://ruweyda.org', desc: 'Website for a women-led vocational training institute in Mogadishu, with courses and enrollment.' },
  ],
  links: [
    { label: 'Website', handle: 'engabdalla.dev', url: 'https://engabdalla.dev', icon: Globe },
    { label: 'GitHub', handle: 'engabdullah-2024', url: 'https://github.com/engabdullah-2024', icon: Branch },
    { label: 'LinkedIn', handle: 'abdalla-ali', url: 'https://www.linkedin.com/in/abdalla-ali-6653b3427/', icon: Briefcase },
    { label: 'X', handle: '@enga95311', url: 'https://x.com/enga95311', icon: AtSign },
    { label: 'WhatsApp', handle: '+252 61 316 9435', url: 'https://wa.me/252613169435', icon: Chat },
    { label: 'Email', handle: 'enga95311@gmail.com', url: 'mailto:enga95311@gmail.com', icon: Mail },
  ],
};

const open = (url: string) => Linking.openURL(url).catch(() => {});

export default function DevScreen() {
  const t = useTheme();
  return (
    <SafeAreaView edges={['top']} style={[styles.flex, { backgroundColor: t.bg }]}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.hero, { backgroundColor: t.primary }]}>
          <View style={[styles.photoRing, { borderColor: t.accent }]}>
            <Image source={require('../../../assets/images/dev.png')} style={styles.photo} contentFit="cover" contentPosition="top" accessibilityLabel="Photo of Abdalla Ali" />
          </View>
          <Text style={styles.heroSmall}>Made by</Text>
          <Text style={styles.heroName}>{DEV.name}</Text>
          <Text style={styles.heroRole}>{DEV.role}</Text>
          <Text style={styles.heroLoc}>{DEV.location}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }]}>
          <Text style={[styles.p, { color: t.ink }]}>{DEV.bio}</Text>
          <Text style={[styles.quote, { color: t.primary, borderLeftColor: t.accent }]}>{DEV.quote}</Text>
        </View>

        <View style={styles.stats}>
          {DEV.stats.map((s) => (
            <View key={s.label} style={[styles.stat, { backgroundColor: t.surface, borderColor: t.line }]}>
              <Text style={[styles.statVal, { color: t.primary }]}>{s.value}</Text>
              <Text style={[styles.small, { color: t.muted }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.h2, { color: t.ink }]}>Contact</Text>
        <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line, paddingVertical: 4 }]}>
          {DEV.links.map((l, i) => (
            <Pressable
              key={l.label}
              onPress={() => open(l.url)}
              accessibilityRole="link"
              accessibilityLabel={`${l.label}: ${l.handle}`}
              style={({ pressed }) => [styles.link, i < DEV.links.length - 1 && { borderBottomWidth: 2, borderBottomColor: t.line }, pressed && { opacity: 0.6 }]}
            >
              <View style={[styles.linkIcon, { backgroundColor: t.dark ? '#22386B' : '#E5EEFC' }]}>
                <l.icon size={20} color={t.primary} />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.linkLabel, { color: t.ink }]}>{l.label}</Text>
                <Text style={[styles.small, { color: t.muted }]} numberOfLines={1}>{l.handle}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.h2, { color: t.ink }]}>Projects</Text>
        {DEV.projects.map((p) => (
          <Pressable
            key={p.name}
            onPress={() => open(p.url)}
            accessibilityRole="link"
            style={({ pressed }) => [styles.card, styles.project, { backgroundColor: t.surface, borderColor: t.line, borderBottomWidth: pressed ? 2 : 4 }]}
          >
            <View style={styles.between}>
              <Text style={[styles.h3, { color: t.ink }]}>{p.name}</Text>
              <Text style={[styles.small, { color: t.primary }]}>{p.url.replace('https://', '')}</Text>
            </View>
            <Text style={[styles.p, { color: t.muted }]}>{p.desc}</Text>
          </Pressable>
        ))}

        <Text style={[styles.h2, { color: t.ink }]}>Skills</Text>
        <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line, gap: 14 }]}>
          {DEV.skills.map((g) => (
            <View key={g.group} style={{ gap: 8 }}>
              <Text style={[styles.h3, { color: t.ink }]}>{g.group}</Text>
              <View style={styles.chips}>
                {g.items.map((s) => (
                  <Text key={s} style={[styles.chip, { color: t.ink, borderColor: t.line, backgroundColor: t.bg }]}>{s}</Text>
                ))}
              </View>
            </View>
          ))}
        </View>

        <Text style={[styles.h2, { color: t.ink }]}>Education</Text>
        <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line, gap: 14 }]}>
          {DEV.education.map((e) => (
            <View key={e.title} style={styles.edu}>
              <View style={[styles.dot, { backgroundColor: t.accent, borderColor: t.accentShadow }]} />
              <View style={styles.flex}>
                <Text style={[styles.h3, { color: t.ink }]}>{e.title}</Text>
                <Text style={[styles.small, { color: t.muted }]}>{e.place}, {e.when}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={[styles.footer, { color: t.muted }]}>PyPath was made to help classmates learn Python. Version 1.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { padding: 16, gap: 14, paddingBottom: 40 },
  hero: { borderRadius: 22, padding: 22, alignItems: 'center', gap: 2 },
  photoRing: { borderWidth: 4, borderRadius: 80, padding: 3, marginBottom: 10, backgroundColor: '#fff' },
  photo: { width: 132, height: 132, borderRadius: 66, backgroundColor: '#E5EEFC' },
  heroSmall: { fontFamily: font.bold, fontSize: 14, color: '#DCE7FB' },
  heroName: { fontFamily: font.black, fontSize: 30, color: '#fff', letterSpacing: -0.6 },
  heroRole: { fontFamily: font.bold, fontSize: 15, color: '#FFD43B', textAlign: 'center' },
  heroLoc: { fontFamily: font.regular, fontSize: 14, color: '#DCE7FB' },
  card: { borderWidth: 2, borderRadius: 18, padding: 14, gap: 10 },
  p: { fontFamily: font.regular, fontSize: 15, lineHeight: 22 },
  quote: { fontFamily: font.black, fontSize: 16, lineHeight: 22, borderLeftWidth: 4, paddingLeft: 10 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { flexBasis: '47%', flexGrow: 1, borderWidth: 2, borderBottomWidth: 4, borderRadius: 16, padding: 12 },
  statVal: { fontFamily: font.black, fontSize: 24 },
  small: { fontFamily: font.regular, fontSize: 13 },
  h2: { fontFamily: font.black, fontSize: 21, marginTop: 6 },
  h3: { fontFamily: font.black, fontSize: 16 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, minHeight: 56 },
  linkIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  linkLabel: { fontFamily: font.bold, fontSize: 16 },
  project: { gap: 6 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { fontFamily: font.bold, fontSize: 13, borderWidth: 2, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, overflow: 'hidden' },
  edu: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 3, marginTop: 3 },
  footer: { fontFamily: font.regular, fontSize: 13, textAlign: 'center', marginTop: 8 },
});
