import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Card, H1, Muted, Screen } from '../components/ui';
import ProposalCard from '../components/ProposalCard';
import HistoryScreen from './HistoryScreen';
import { useAssistant } from '../context/AssistantContext';
import { colors } from '../theme';

/** Orders tab: "Review" (pending proposal) and "History" sections. */
export default function ReviewOrderScreen({ navigation }) {
  const { proposal, confirm, cancel, confirming, messages, runDirections } = useAssistant();
  const [tab, setTab] = useState('review');
  const last = [...messages].reverse().find((m) => m.role === 'assistant');

  return (
    <Screen>
      <H1>Orders</H1>
      <View style={st.tabs}>
        {[['review', 'Review'], ['history', 'History']].map(([k, label]) => (
          <Pressable key={k} onPress={() => setTab(k)} style={[st.tab, tab === k && st.tabOn]}>
            <Text style={{ fontWeight: '800', color: tab === k ? '#392b21' : '#167d63' }}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {tab === 'review' ? (
        <>
          {last ? <Muted accessibilityLiveRegion="polite" style={{ marginBottom: 6 }}>{last.text}</Muted> : null}
          {proposal ? (
            <ProposalCard proposal={proposal} onConfirm={confirm} onCancel={cancel} confirming={confirming} />
          ) : (
            <Card><Muted>No order proposal yet. Ask the assistant to find a meal.</Muted>
              <Button title="Find a meal" onPress={() => navigation.navigate('Home')} style={{ marginTop: 10 }} /></Card>
          )}
        </>
      ) : (
        <HistoryScreen onDirections={(o) => runDirections({ orderId: o.id, latitude: o.latitude, longitude: o.longitude, label: o.restaurantName })} />
      )}
    </Screen>
  );
}
const st = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: 10, marginVertical: 14 },
  tab: { flex: 1, padding: 12, borderRadius: 16, alignItems: 'center', backgroundColor: '#dff4eb' },
  tabOn: { backgroundColor: colors.yellow },
});
