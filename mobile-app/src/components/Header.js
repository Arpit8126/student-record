import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { colors, themeMode, toggleTheme } = useTheme();
  const { logout } = useAuth();
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
      setDateStr(now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={[styles.headerContainer, { backgroundColor: colors.headerBg, borderBottomColor: colors.border }]}>
      <View style={styles.topRow}>
        <View style={styles.brandBox}>
          <View style={styles.brandLogoBadge}>
            <FontAwesome5 name="graduation-cap" size={17} color="#ffffff" />
          </View>
          <View>
            <Text style={[styles.brandTitle, { color: colors.text }]}>GLA UNIVERSITY</Text>
            <Text style={[styles.brandSub, { color: colors.textMuted }]}>Academic Intelligence Hub &bull; 2026-27</Text>
          </View>
        </View>

        <View style={styles.actionBtns}>
          <TouchableOpacity 
            onPress={toggleTheme} 
            style={[styles.iconBtn, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}
            activeOpacity={0.7}
          >
            <Ionicons name={themeMode === 'dark' ? 'sunny-outline' : 'moon-outline'} size={17} color={colors.text} />
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={logout} 
            style={styles.logoutBtn}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="logout" size={14} color="#f43f5e" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.livePillRow, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
        <View style={styles.liveIndicator}>
          <View style={[styles.liveDot, { backgroundColor: '#10b981' }]} />
          <Text style={styles.liveTag}>LIVE</Text>
        </View>
        <Text style={[styles.timeText, { color: colors.text }]}>{timeStr}</Text>
        <Text style={[styles.dotSep, { color: colors.textMuted }]}>|</Text>
        <Text style={[styles.dateText, { color: colors.textSecondary }]}>{dateStr}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  brandBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandLogoBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#1d4ed8',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1d4ed8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  brandSub: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  actionBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.4)',
    backgroundColor: 'rgba(244, 63, 94, 0.1)',
  },
  logoutText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#f43f5e',
  },
  livePillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    gap: 8,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#10b981',
  },
  timeText: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  dotSep: {
    fontSize: 10,
  },
  dateText: {
    fontSize: 11,
    fontWeight: '500',
  }
});
