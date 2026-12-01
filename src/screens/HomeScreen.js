import React, { useCallback, useRef } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Card, H1, Muted, Pill, Screen } from '../components/ui';
import VoiceOrb from '../components/VoiceOrb';
import ChatBubble from '../components/ChatBubble';
import { useAssistant } from '../context/AssistantContext';
import { useVoiceInput } from '../services/useVoiceInput';
import { colors } from '../theme';

const SAMPLE = 'Find me the cheapest vegetarian lunch for no more than 200 rupees. Prepare an order and then show me how to get there.';

export default function HomeScreen({ navigation }) {
  const { messages, draft, setDraft, busy, proposal, failedText, sendMessage, retry, newChat, notice, runDirections } = useAssistant();
  const lastOrderDirections = () => sendMessage('Open directions for my last order.');
  const onTranscript = useCallback((t) => setDraft(t), [setDraft]); // transcript shown & editable BEFORE submission
  const { listening, start, stop } = useVoiceInput({ onTranscript, onNotice: notice });
  const input = useRef(null);

  return (
    <Screen>
      <View style={{ alignItems: 'center', paddingVertical: 10 }}>
        <Pill>YOUR PERSONAL FOOD AGENT</Pill>
        <H1 style={{ textAlign: 'center', marginTop: 12 }}>Hello, <Text style={{ color: colors.accent }}>ask me.</Text>{'\n'}Let's find your meal.</H1>
        <Muted style={{ textAlign: 'center' }}>I'll find the cheapest available meal within your budget.</Muted>
        <VoiceOrb listening={listening} onPressIn={start} onPressOut={stop} />
        <Text accessibilityLiveRegion="polite" style={{ color: listening ? colors.accent : colors.muted, fontWeight: listening ? '800' : '400' }}>
          {listening ? '● Listening… release to stop' : 'Hold the orb to speak · English'}
        </Text>
      </View>

      <Card>
        <TextInput
          ref={input}
          style={st.input}
          multiline
          value={draft}
          onChangeText={setDraft}
          placeholder="Or type your request… (transcript appears here, edit before sending)"
          placeholderTextColor="#a99bb0"
          editable={!busy}
        />
        <View style={st.row}>
          <Button title="Sample" onPress={() => setDraft(SAMPLE)} style={{ flex: 1 }} />
          <Button title="Send ↗" kind="primary" onPress={() => sendMessage(draft)} loading={busy} style={{ flex: 1.4 }} />
        </View>
        <View style={st.row}>
          <Button title="Directions: last order" onPress={lastOrderDirections} disabled={busy} style={{ flex: 1 }} />
          <Button title="New request" onPress={newChat} style={{ flex: 1 }} />
        </View>
      </Card>

      {messages.map((m) => <ChatBubble key={m.id} m={m} />)}
      {busy && <View style={{ flexDirection: 'row', gap: 8, padding: 8 }}><ActivityIndicator color={colors.accent} /><Muted>Thinking…</Muted></View>}
      {failedText && !busy ? <Button title="Retry last request" onPress={retry} /> : null}
      {proposal ? (
        <Card style={{ backgroundColor: '#f1e2f6' }}>
          <Text style={{ fontWeight: '800', color: colors.ink }}>Prepared: {proposal.itemName} · ₹{proposal.total}</Text>
          <Muted>Waiting for your approval. Nothing is ordered yet.</Muted>
          <Button title="Review order" kind="primary" onPress={() => navigation.navigate('Orders')} style={{ marginTop: 10 }} />
        </Card>
      ) : null}
    </Screen>
  );
}
const st = StyleSheet.create({
  input: { minHeight: 90, textAlignVertical: 'top', backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 12, color: colors.ink },
  row: { flexDirection: 'row', gap: 10, marginTop: 10 },
});
