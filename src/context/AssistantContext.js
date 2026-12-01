import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';
import { useAuth } from './AuthContext';
import { DIRECTION_TEXT, openDirections } from '../services/directions';

const Ctx = createContext(null);
export const useAssistant = () => useContext(Ctx);
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function AssistantProvider({ children }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [draft, setDraftState] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [proposal, setProposal] = useState(null);
  const [failedText, setFailedText] = useState(null);
  const [ordersVersion, setOrdersVersion] = useState(0); // bump to refresh history
  const confirmingRef = useRef(false);
  const messagesRef = useRef([]);
  const key = user ? `po_chat_${user.id}` : null;

  const addMsg = useCallback((role, text, extra = {}) => {
    setMessages((m) => {
      const next = [...m, { id: uid(), role, text, ts: Date.now(), ...extra }].slice(-40);
      messagesRef.current = next;
      return next;
    });
  }, []);

  // Restore chat + draft (survives app restarts / process death).
  useEffect(() => {
    if (!key) return;
    AsyncStorage.getItem(key).then((raw) => {
      try {
        const s = JSON.parse(raw || '{}');
        setMessages(s.messages || []);
        messagesRef.current = s.messages || [];
        setDraftState(s.draft || '');
      } catch {}
    });
  }, [key]);
  useEffect(() => {
    if (key) AsyncStorage.setItem(key, JSON.stringify({ messages, draft })).catch(() => {});
  }, [key, messages, draft]);

  // The server is the source of truth for the pending proposal: restore it on start + every foreground.
  const refreshProposal = useCallback(async () => {
    if (!user) return;
    try { setProposal((await api.get('/api/proposals/current')).proposal); } catch {}
  }, [user]);
  useEffect(() => {
    refreshProposal();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refreshProposal());
    return () => sub.remove();
  }, [refreshProposal]);

  const runDirections = useCallback(async (target) => {
    const outcome = await openDirections(target);
    addMsg('assistant', DIRECTION_TEXT[outcome], { kind: outcome });
    try { await api.post(`/api/orders/${target.orderId}/directions`, { outcome }); setOrdersVersion((v) => v + 1); } catch {}
    return outcome;
  }, [addMsg]);

  const sendMessage = useCallback(async (raw) => {
    const text = (raw || '').trim();
    if (!text) { addMsg('assistant', 'Please type or record a request first.'); return; }
    if (busy) return;
    setBusy(true);
    setFailedText(null);
    const history = messagesRef.current.filter((m) => !m.error && (m.role === 'user' || m.role === 'assistant')).slice(-8).map((m) => ({ role: m.role, content: m.text }));
    addMsg('user', text);
    setDraftState('');
    try {
      const res = await api.post('/api/agent/run', { message: text, history });
      addMsg('assistant', res.reply, { runId: res.runId });
      if (res.proposal) setProposal(res.proposal);
      if (res.deviceAction?.type === 'OPEN_MAPS') await runDirections(res.deviceAction); // allowlisted device action
    } catch (e) {
      addMsg('assistant', e.message, { error: true });
      setFailedText(text); // retry path
    } finally {
      setBusy(false);
      refreshProposal();
    }
  }, [busy, addMsg, runDirections, refreshProposal]);

  const retry = useCallback(() => failedText && sendMessage(failedText), [failedText, sendMessage]);

  const confirm = useCallback(async () => {
    if (!proposal || confirmingRef.current) return; // ref guard stops double taps; the server enforces it for real
    confirmingRef.current = true;
    setConfirming(true);
    const p = proposal;
    try {
      const { order } = await api.post(`/api/proposals/${p.id}/confirm`, { expectedItemId: p.itemId, expectedTotal: p.total });
      setProposal(null);
      setOrdersVersion((v) => v + 1);
      addMsg('assistant', `Sandbox order saved: ${order.itemName} for ₹${order.total}. No real purchase was made.`, { kind: 'order_saved' });
      if (p.wantsDirections) await runDirections({ orderId: order.id, latitude: order.latitude, longitude: order.longitude, label: order.restaurantName });
    } catch (e) {
      if (e.code === 'STALE_PROPOSAL') {
        setProposal(e.details?.proposal || null); // updated proposal needs fresh approval
        addMsg('assistant', e.message, { kind: 'stale' });
      } else if (e.code === 'NETWORK') {
        addMsg('assistant', `${e.message} Your prepared order is kept. Tap Confirm again to retry; it can never create a duplicate.`, { error: true });
      } else {
        addMsg('assistant', e.message, { error: true });
        refreshProposal();
      }
    } finally {
      confirmingRef.current = false;
      setConfirming(false);
    }
  }, [proposal, addMsg, runDirections, refreshProposal]);

  const cancel = useCallback(async () => {
    if (!proposal) return;
    try {
      await api.post(`/api/proposals/${proposal.id}/cancel`);
      setProposal(null);
      addMsg('assistant', 'Proposal cancelled. No order was created.');
    } catch (e) {
      addMsg('assistant', e.message, { error: true });
      refreshProposal();
    }
  }, [proposal, addMsg, refreshProposal]);

  const newChat = useCallback(() => { setMessages([]); messagesRef.current = []; setDraftState(''); setFailedText(null); }, []);

  return (
    <Ctx.Provider
      value={{ messages, draft, setDraft: setDraftState, busy, confirming, proposal, failedText, ordersVersion,
        sendMessage, retry, confirm, cancel, newChat, runDirections, refreshProposal, notice: (t) => addMsg('assistant', t, { error: true }) }}
    >
      {children}
    </Ctx.Provider>
  );
}
