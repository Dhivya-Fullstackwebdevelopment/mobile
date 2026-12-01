import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

const BADGES = { order_saved: 'SANDBOX ORDER SAVED', maps_opened: 'MAPS OPENED', browser_fallback_opened: 'BROWSER FALLBACK OPENED', could_not_open: 'COULD NOT OPEN DIRECTIONS', stale: 'CATALOGUE CHANGED' };

export default function ChatBubble({ m }) {
  const user = m.role === 'user';
  return (
    <View style={[st.bubble, user ? st.user : st.ai, m.error && { borderColor: colors.error, borderWidth: 1 }]}>
      {m.kind && BADGES[m.kind] ? <Text style={[st.badge, m.kind === 'could_not_open' && { color: colors.error }]}>{BADGES[m.kind]}</Text> : null}
      <Text style={{ color: user ? '#fff' : m.error ? colors.error : colors.ink, lineHeight: 22 }}>{user ? '' : '✦ '}{m.text}</Text>
    </View>
  );
}
const st = StyleSheet.create({
  bubble: { padding: 14, borderRadius: 20, marginVertical: 6, maxWidth: '88%' },
  user: { backgroundColor: colors.bubbleUser, alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  ai: { backgroundColor: 'rgba(255,255,255,0.8)', alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  badge: { fontSize: 10, fontWeight: '800', letterSpacing: 1, color: colors.green, marginBottom: 4 },
});
