import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Button, Card, H1, H2, Muted, Screen, mealEmoji } from '../components/ui';
import { api } from '../api/client';
import { useAssistant } from '../context/AssistantContext';
import { colors } from '../theme';

export default function ExploreScreen({ navigation }) {
  const { setDraft } = useAssistant();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try { setItems((await api.get('/api/menu')).items); setError(''); } catch (e) { setError(e.message); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load])); // always live catalogue data

  return (
    <Screen>
      <H1>Explore meals</H1>
      <Muted>Live catalogue · INR · fictional pickup</Muted>
      {error ? <Card><Text style={{ color: colors.error }}>{error}</Text><Button title="Retry" onPress={load} /></Card> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
        {(items || []).map((i) => (
          <Card key={i.id} style={{ width: '48%', marginVertical: 0, padding: 14, opacity: i.available ? 1 : 0.6 }}>
            <Text style={{ fontSize: 34 }}>{mealEmoji(i.vegetarian)}</Text>
            <H2 style={{ fontSize: 16 }}>{i.name}</H2>
            <Muted style={{ fontSize: 12 }}>{i.restaurantName} · {i.vegetarian ? 'Veg' : 'Non-veg'}</Muted>
            <Muted style={{ fontSize: 12 }}>{i.description}</Muted>
            <Text style={{ fontWeight: '800', fontSize: 18, color: colors.accent, marginTop: 6 }}>₹{i.price}</Text>
            <Text style={{ color: i.available ? colors.green : colors.error, fontSize: 12, marginBottom: 8 }}>{i.available ? 'Available' : 'Unavailable'}</Text>
            <Button title="Ask" disabled={!i.available} onPress={() => { setDraft(`Find the cheapest ${i.vegetarian ? 'vegetarian' : 'non-vegetarian'} meal for no more than ${i.price} rupees`); navigation.navigate('Home'); }} />
          </Card>
        ))}
      </View>
    </Screen>
  );
}
