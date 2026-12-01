import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Card, FoodIcon, H2, Muted, Pill } from './ui';
import { colors } from '../theme';

/** Review card: exact restaurant, meal, quantity, total and sandbox label with Confirm / Cancel. */
export default function ProposalCard({ proposal, onConfirm, onCancel, confirming }) {
  const p = proposal;
  return (
    <Card style={{ backgroundColor: '#fff', borderColor: '#eae5ed' }}>
      <Pill>REVIEW REQUIRED · SANDBOX</Pill>
      <View style={st.row}>
        <FoodIcon veg={p.vegetarian} />
        <View style={{ flex: 1 }}>
          <H2>{p.itemName}</H2>
          <Muted>{p.restaurantName} · {p.vegetarian ? 'Vegetarian' : 'Non-vegetarian'} · Qty {p.quantity}</Muted>
        </View>
      </View>
      <Line l="Subtotal" r={`₹${p.price}`} />
      <Line l="Tax & fees" r="₹0" />
      <Line l="Delivery (pickup only)" r="₹0" />
      <View style={[st.line, st.total]}>
        <Text style={st.totalL}>Total</Text>
        <Text style={st.price}>₹{p.total}</Text>
      </View>
      <Muted style={{ fontSize: 12 }}>Fictional sandbox pickup · all costs included · no payment or delivery{p.wantsDirections ? ' · Maps opens after you confirm' : ''}</Muted>
      <View style={st.actions}>
        <Button title="Cancel" onPress={onCancel} disabled={confirming} style={{ flex: 1 }} />
        <Button title="Confirm order" kind="teal" onPress={onConfirm} loading={confirming} style={{ flex: 1.4 }} />
      </View>
    </Card>
  );
}
const Line = ({ l, r }) => (
  <View style={st.line}><Text style={{ color: colors.muted }}>{l}</Text><Text style={{ fontWeight: '700', color: colors.ink }}>{r}</Text></View>
);
const st = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14, alignItems: 'center', marginVertical: 14 },
  line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  total: { borderTopWidth: 1, borderTopColor: colors.line, marginTop: 6, paddingTop: 12, alignItems: 'center' },
  totalL: { fontWeight: '800', color: colors.ink, fontSize: 16 },
  price: { fontSize: 32, fontWeight: '800', color: colors.accent },
  actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
