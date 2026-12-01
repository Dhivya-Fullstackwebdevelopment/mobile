import React, { useCallback, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Button, Card, H1, H2, Muted, Pill, Screen } from '../components/ui';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';
import { colors } from '../theme';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ orders: 0 });
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    try {
      setItems((await api.get('/api/menu')).items);
      setStats({ orders: (await api.get('/api/orders')).orders.length });
    } catch (e) { setMsg(e.message); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const patch = async (id, body) => {
    try { await api.patch(`/api/admin/catalog/${id}`, body); setMsg(`Updated ${id}`); load(); } catch (e) { setMsg(e.message); }
  };
  const reset = async (all) => {
    try { await api.post(`/api/admin/reset${all ? '?all=true' : ''}`); setMsg(all ? 'Catalogue reset and activity wiped.' : 'Catalogue reset.'); load(); } catch (e) { setMsg(e.message); }
  };

  return (
    <Screen>
      <View style={{ alignItems: 'center' }}>
        <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 30, color: '#fff' }}>✦</Text></View>
        <H1 style={{ marginTop: 10 }}>{user?.name}</H1>
        <Muted>{user?.email}</Muted>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
        <Stat n={stats.orders} l="Sandbox orders" /><Stat n="INR" l="Currency" />
      </View>

      <Card>
        <Pill>EVALUATION LAB · DEV ONLY</Pill>
        <H2 style={{ marginTop: 8 }}>Change catalogue</H2>
        <Muted style={{ fontSize: 12 }}>Edit price or availability, then confirm a prepared order to see the stale-proposal flow.</Muted>
        {items.map((i) => (
          <View key={i.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.line }}>
            <View style={{ flex: 1 }}><Text style={{ fontWeight: '700', color: colors.ink }}>{i.id} · {i.name}</Text></View>
            <TextInput
              defaultValue={String(i.price)} keyboardType="number-pad" key={`${i.id}-${i.price}`}
              onEndEditing={(e) => { const v = Number(e.nativeEvent.text); if (Number.isFinite(v) && v !== i.price) patch(i.id, { price: v }); }}
              style={{ width: 64, borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 8, textAlign: 'center', backgroundColor: '#fff' }}
            />
            <Button title={i.available ? 'On' : 'Off'} onPress={() => patch(i.id, { available: !i.available })} style={{ width: 62 }} />
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          <Button title="Reset seed" onPress={() => reset(false)} style={{ flex: 1 }} />
          <Button title="Reset all" onPress={() => reset(true)} style={{ flex: 1 }} />
        </View>
        {msg ? <Text style={{ color: colors.muted, marginTop: 8 }}>{msg}</Text> : null}
      </Card>

      <Card>
        <H2>About this prototype</H2>
        <Muted>Backend: {API_URL}{'\n'}Sandbox orders only: no payments, delivery or real merchants. Voice transcripts are sent as text; audio is never stored.</Muted>
      </Card>
      <Button title="Sign out" onPress={signOut} />
    </Screen>
  );
}
const Stat = ({ n, l }) => (
  <View style={{ flex: 1, backgroundColor: '#f7edf8', borderRadius: 16, padding: 14, alignItems: 'center' }}>
    <Text style={{ fontSize: 24, fontWeight: '800', color: '#93499e' }}>{n}</Text><Text style={{ color: colors.muted }}>{l}</Text>
  </View>
);
