import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/** Push-to-talk orb: hold to record, release to stop. Pulses while recording (visible recording state). */
export default function VoiceOrb({ listening, onPressIn, onPressOut, size = 152 }) {
  const float = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(float, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [float]);

  useEffect(() => {
    if (!listening) { pulse.setValue(1); return undefined; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1.1, duration: 500, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [listening, pulse]);

  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -7] });
  return (
    <Pressable onPressIn={onPressIn} onPressOut={onPressOut} accessibilityRole="button" accessibilityLabel="Hold to speak" style={{ alignSelf: 'center', marginVertical: 18 }}>
      <Animated.View style={{ transform: [{ translateY: listening ? 0 : translateY }, { scale: pulse }] }}>
        <View style={[styles.halo, { width: size + 30, height: size + 30, borderRadius: (size + 30) / 2, opacity: listening ? 1 : 0 }]} />
        <LinearGradient
          colors={['#ffddf7', '#ee91db', '#b78cdb', '#8de7e8', '#62558f']}
          start={{ x: 0.3, y: 0.1 }} end={{ x: 0.8, y: 1 }}
          style={[styles.orb, { width: size, height: size, borderRadius: size / 2 }]}
        >
          <View style={styles.shine} />
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  orb: { borderWidth: 2, borderColor: '#fff', shadowColor: '#a45ea9', shadowOpacity: 0.35, shadowRadius: 20, shadowOffset: { width: 0, height: 12 }, elevation: 8 },
  shine: { position: 'absolute', top: '10%', left: '16%', width: '30%', height: '16%', borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.75)' },
  halo: { position: 'absolute', top: -15, left: -15, backgroundColor: 'rgba(214,155,215,0.3)' },
});
