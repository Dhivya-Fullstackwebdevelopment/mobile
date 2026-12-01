import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Card, H1, Muted, Pill, Screen } from '../components/ui';
import VoiceOrb from '../components/VoiceOrb';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

export default function LoginScreen() {
  const { signIn, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('demo@pocketoperator.dev');
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    console.log('Sign in button clicked!');

    setError('');
    setLoading(true);

    try {
      console.log('Login API calling...');

      if (mode === 'login') {
        const response = await signIn(email.trim(), password);
        console.log('Login success:', response);
      } else {
        const response = await register(
          name.trim(),
          email.trim(),
          password
        );
        console.log('Register success:', response);
      }
    } catch (e) {
      console.log('Login error:', e);

      setError(e?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ alignItems: 'center', paddingTop: 20 }}>
          <VoiceOrb size={110} />
          <Pill>YOUR PERSONAL FOOD AGENT</Pill>
          <H1 style={{ textAlign: 'center', marginTop: 12 }}>Pocket <Text style={{ color: colors.accent }}>Operator</Text></H1>
          <Muted style={{ textAlign: 'center' }}>Voice-driven sandbox meal assistant. Fictional data only.</Muted>
        </View>
        <Card>
          {mode === 'register' && (<><Label t="Name" /><TextInput style={st.input} value={name} onChangeText={setName} placeholder="Your name" /></>)}
          <Label t="Email" />
          <TextInput style={st.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" />
          <Label t="Password" />
          <TextInput style={st.input} value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••" />
          {error ? <Text style={{ color: colors.error, marginTop: 10 }}>{error}</Text> : null}
          <Button title={mode === 'login' ? 'Sign in' : 'Create account'} kind="primary" onPress={submit} loading={loading} style={{ marginTop: 16 }} />
          <Button title={mode === 'login' ? 'New here? Create account' : 'Have an account? Sign in'} onPress={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} style={{ marginTop: 10 }} />
        </Card>
        {/* <Muted style={{ textAlign: 'center', fontSize: 12 }}>Demo login is pre-filled. Prototype with synthetic data; no real orders or payments.</Muted> */}
      </KeyboardAvoidingView>
    </Screen>
  );
}
const Label = ({ t }) => <Text style={{ fontWeight: '700', color: colors.ink, marginTop: 14, marginBottom: 6 }}>{t}</Text>;
const st = StyleSheet.create({
  input: { backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 12, color: colors.ink },
});
