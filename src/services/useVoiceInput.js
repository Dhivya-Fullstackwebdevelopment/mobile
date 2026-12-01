import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';

/**
 * Push-to-talk (hold to record). Raw audio is never stored/sent by the app: only the transcript text.
 * Handles: unavailable recogniser, denied permission, empty recording, background transitions.
 */
export function useVoiceInput({ onTranscript, onNotice }) {
  const [listening, setListening] = useState(false);
  const gotSpeech = useRef(false);
  const errored = useRef(false);
  const pressing = useRef(false);

  useSpeechRecognitionEvent('start', () => setListening(true));
  useSpeechRecognitionEvent('result', (e) => {
    const t = e.results?.[0]?.transcript?.trim();
    if (t) { gotSpeech.current = true; onTranscript(t, !!e.isFinal); }
  });
  useSpeechRecognitionEvent('error', (e) => {
    errored.current = true;
    setListening(false);
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed')
      onNotice('Microphone permission denied. Enable it in Settings, or just type your request.');
    else if (e.error === 'no-speech' || e.error === 'speech-timeout') onNotice('No speech captured. Hold the orb and try again, or type your request.');
    else if (e.error !== 'aborted') onNotice(`Voice is unavailable (${e.error}). You can still type your request.`);
  });
  useSpeechRecognitionEvent('end', () => {
    setListening(false);
    if (!gotSpeech.current && !errored.current) onNotice('No speech captured. Hold the orb and try again, or type your request.');
  });

  const start = useCallback(async () => {
    pressing.current = true;
    gotSpeech.current = false;
    errored.current = false;
    try {
      if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
        onNotice('Voice recognition is not available on this device. You can still type your request.');
        return;
      }
      const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!perm.granted) {
        errored.current = true;
        onNotice('Microphone permission denied. Enable it in Settings, or just type your request.');
        return;
      }
      if (!pressing.current) return; // released while the permission dialog was open
      ExpoSpeechRecognitionModule.start({ lang: 'en-IN', interimResults: true, maxAlternatives: 1, continuous: false });
    } catch {
      onNotice('Voice could not start. You can still type your request.');
    }
  }, [onNotice]);

  const stop = useCallback(() => {
    pressing.current = false;
    try { ExpoSpeechRecognitionModule.stop(); } catch {}
  }, []);

  // Never keep recording in the background.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') { pressing.current = false; try { ExpoSpeechRecognitionModule.abort(); } catch {} setListening(false); }
    });
    return () => sub.remove();
  }, []);

  return { listening, start, stop };
}


// import { useCallback, useState } from 'react';


// export function useVoiceInput({ onTranscript, onNotice }) {
//   const [listening, setListening] = useState(false);

//   const start = useCallback(async () => {
//     setListening(false);

//     onNotice?.(
//       'Voice recognition is temporarily disabled. Please type your request.'
//     );
//   }, [onNotice]);

//   const stop = useCallback(() => {
//     setListening(false);
//   }, []);

//   return { listening, start, stop };
// }