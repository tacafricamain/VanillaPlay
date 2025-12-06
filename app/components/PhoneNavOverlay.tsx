import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { usePhoneNav } from '@/app/context/PhoneNavContext';
import { Colors } from '@/constants/Colors';

export default function PhoneNavOverlay() {
  const { phoneOpen, closePhone } = usePhoneNav();
  const colorScheme = 'light';
  const colors = Colors[colorScheme];

  if (!phoneOpen) return null;

  return (
    <View style={[styles.overlay, { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
      <View style={[styles.sheet, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>Phone Navigation</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Example phone nav overlay. Tap close to return.</Text>
        <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]} onPress={closePhone}>
          <Text style={{ color: '#fff' }}>Close</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  sheet: {
    width: '90%',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  subtitle: { fontSize: 14, marginBottom: 16, textAlign: 'center' },
  button: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
});
