import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../theme';

export function Screen({ children, scroll = true, style, contentStyle }) {
  return (
    <LinearGradient colors={[colors.bgTop, colors.bgMid, colors.bgEnd]} style={[{ flex: 1 }, style]}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {scroll ? (
          <ScrollView contentContainerStyle={[s.scroll, contentStyle]} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        ) : (
          <View style={[s.scroll, { flex: 1 }, contentStyle]}>{children}</View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

export const Card = ({ children, style }) => <View style={[s.card, style]}>{children}</View>;
export const Pill = ({ children, color = colors.pillText, bg = colors.pill }) => (
  <View style={[s.pill, { backgroundColor: bg }]}><Text style={[s.pillText, { color }]}>{children}</Text></View>
);
export const H1 = ({ children, style }) => <Text style={[s.h1, style]}>{children}</Text>;
export const H2 = ({ children, style }) => <Text style={[s.h2, style]}>{children}</Text>;
export const Muted = ({ children, style }) => <Text style={[s.muted, style]}>{children}</Text>;

export function Button({ title, onPress, kind = 'secondary', disabled, loading, style, icon }) {
  const primary = kind === 'primary';
  const inner = (
    <View style={s.btnInner}>
      {loading ? <ActivityIndicator color={primary ? '#fff' : colors.accent} /> : null}
      <Text style={[s.btnText, primary && { color: '#fff' }, kind === 'teal' && { color: '#fff' }]}>{icon ? `${icon} ` : ''}{title}</Text>
    </View>
  );
  return (
    <Pressable onPress={onPress} disabled={disabled || loading} style={({ pressed }) => [{ opacity: disabled ? 0.5 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }, style]} accessibilityRole="button" accessibilityLabel={title}>
      {primary ? (
        <LinearGradient colors={[colors.magenta, colors.pink]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.btn}>{inner}</LinearGradient>
      ) : (
        <View style={[s.btn, kind === 'teal' ? { backgroundColor: colors.teal } : { backgroundColor: 'rgba(255,255,255,0.8)', borderWidth: 1, borderColor: '#fff' }]}>{inner}</View>
      )}
    </Pressable>
  );
}

export const mealEmoji = (veg) => (veg ? '🥗' : '🍗');
export const FoodIcon = ({ veg, size = 72 }) => (
  <View style={{ width: size, height: size, borderRadius: size / 3, backgroundColor: colors.tint, alignItems: 'center', justifyContent: 'center' }}>
    <Text style={{ fontSize: size / 2 }}>{mealEmoji(veg)}</Text>
  </View>
);

const s = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40 },
  card: { backgroundColor: colors.card, borderColor: '#fff', borderWidth: 1, borderRadius: radius.card, padding: 18, marginVertical: 8, ...shadow },
  pill: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 5 },
  pillText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.7 },
  h1: { fontSize: 32, fontWeight: '800', color: colors.ink, letterSpacing: -1.2, lineHeight: 38 },
  h2: { fontSize: 18, fontWeight: '700', color: colors.ink, letterSpacing: -0.3 },
  muted: { color: colors.muted, lineHeight: 21 },
  btn: { borderRadius: radius.button, paddingVertical: 13, paddingHorizontal: 16, alignItems: 'center' },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnText: { fontWeight: '800', color: '#4a3857', fontSize: 15 },
});
