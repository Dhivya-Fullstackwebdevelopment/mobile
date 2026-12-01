import React, { useCallback, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Button, Card, H1, H2, Muted, Pill, Screen } from '../components/ui';
import { api } from '../api/client';
import { colors } from '../theme';

const TONE = { ok: [colors.green, '#e1f3ea'], error: [colors.error, '#fbe3e8'], rejected: ['#9a6a00', '#fff2cc'] };

/** Observable actions + short decision summaries (no private model reasoning), exportable as JSON trace. */
export default function ActivityScreen() {
  const [runs, setRuns] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try { setRuns((await api.get('/api/runs')).runs); setError(''); } catch (e) { setError(e.message); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const exportRun = (r) => Share.share({ title: `run-${r.runId}.json`, message: JSON.stringify(r, null, 2) });

  return (
    <Screen>
      <H1>Agent activity</H1>
      <Muted>Run ID, tools used, validated inputs, outcomes and timestamps.</Muted>
      {error ? <Card><Text style={{ color: colors.error }}>{error}</Text><Button title="Retry" onPress={load} /></Card> : null}
      {runs && !runs.length ? <Card><Muted>No runs yet.</Muted></Card> : null}
      {(runs || []).map((r) => (
        <Card key={r.runId}>
          <Pill>{r.status.toUpperCase().replace('_', ' ')}</Pill>
          <H2 style={{ marginTop: 8 }}>{r.input}</H2>
          <Muted style={{ fontSize: 12 }}>{new Date(r.createdAt).toLocaleString()} · {r.latencyMs ?? '–'} ms · {r.provider}/{r.model}</Muted>
          {r.summary ? <Text style={{ color: colors.ink, marginTop: 6 }}>{r.summary}</Text> : null}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
            <Button title={open === r.runId ? 'Hide steps' : `Steps (${r.steps.length})`} onPress={() => setOpen(open === r.runId ? null : r.runId)} style={{ flex: 1 }} />
            <Button title="Export JSON" onPress={() => exportRun(r)} style={{ flex: 1 }} />
          </View>
          {open === r.runId && r.steps.map((s, i) => (
            <View key={i} style={{ borderTopWidth: 1, borderTopColor: colors.line, paddingVertical: 8, marginTop: 8 }}>
              <Text style={{ fontWeight: '800', color: (TONE[s.status] || TONE.ok)[0] }}>{s.tool} · {s.status}</Text>
              <Muted style={{ fontSize: 12 }}>{s.summary}</Muted>
              <Text style={{ fontFamily: 'monospace', fontSize: 11, color: colors.muted }}>in: {JSON.stringify(s.input)}</Text>
              <Text style={{ fontFamily: 'monospace', fontSize: 11, color: colors.muted }}>out: {JSON.stringify(s.outcome)}</Text>
            </View>
          ))}
        </Card>
      ))}
    </Screen>
  );
}
