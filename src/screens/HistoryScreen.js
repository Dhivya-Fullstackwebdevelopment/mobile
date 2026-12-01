import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, FoodIcon, H2, Muted, Pill } from '../components/ui';
import { api } from '../api/client';
import { useAssistant } from '../context/AssistantContext';
import { DIRECTION_TEXT } from '../services/directions';
import { colors } from '../theme';

/** Saved orders (persisted in MongoDB, so they survive closing/reopening the app and server restarts). */
export default function HistoryScreen({ onDirections }) {
  const { ordersVersion } = useAssistant();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try { setOrders((await api.get('/api/orders')).orders); setError(''); } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load, ordersVersion]);

  if (error) return <Card><Text style={{ color: colors.error }}>{error}</Text><Button title="Retry" onPress={load} style={{ marginTop: 10 }} /></Card>;
  if (!orders) return <Muted>Loading…</Muted>;
  if (!orders.length) return <Card><Muted>No saved orders yet. Ask the assistant for a meal.</Muted></Card>;

  return orders.map((o) => (
    <Card key={o.id}>
      <Pill color={colors.green} bg="#e1f3ea">SANDBOX ORDER · {o.status.toUpperCase()}</Pill>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', marginVertical: 12 }}>
        <FoodIcon veg={o.vegetarian} size={60} />
        <View style={{ flex: 1 }}>
          <H2>{o.itemName}</H2>
          <Muted>{o.restaurantName} · Qty {o.quantity}</Muted>
          <Muted style={{ fontSize: 12 }}>{new Date(o.createdAt).toLocaleString()}</Muted>
        </View>
        <Text style={{ fontSize: 20, fontWeight: '800', color: colors.accent }}>₹{o.total}</Text>
      </View>
      {o.directionsOutcome ? <Muted style={{ fontSize: 12, marginBottom: 8 }}>Directions: {DIRECTION_TEXT[o.directionsOutcome]}</Muted> : null}
      <Button title="Directions ↗" onPress={() => onDirections(o)} />
    </Card>
  ));
}
