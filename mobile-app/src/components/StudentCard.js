import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function StudentCard({ student, onViewDetails }) {
  const { colors } = useTheme();

  const getInitials = (name) => {
    if (!name) return 'ST';
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  };

  const getCpiStyle = (cpi) => {
    if (!cpi) return { bg: colors.surfaceSoft, text: colors.textMuted };
    if (cpi >= 8.5) return { bg: colors.emeraldBg, text: colors.emerald };
    if (cpi >= 7.0) return { bg: colors.amberBg, text: colors.amber };
    return { bg: colors.roseBg, text: colors.rose };
  };

  const cpiStyle = getCpiStyle(student.cpi);
  const cleanPhone = student.mobile ? student.mobile.replace(/\D/g, '') : '';

  const handleWhatsApp = () => {
    if (!cleanPhone) {
      Alert.alert('Not Available', 'No mobile number listed for this student.');
      return;
    }
    Linking.openURL(`whatsapp://send?phone=91${cleanPhone}`).catch(() => {
      Linking.openURL(`https://wa.me/91${cleanPhone}`);
    });
  };

  const handleCall = () => {
    if (!cleanPhone) {
      Alert.alert('Not Available', 'No mobile number listed for this student.');
      return;
    }
    Linking.openURL(`tel:${cleanPhone}`);
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.topRow}>
        <View style={styles.identityBox}>
          <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>{getInitials(student.name)}</Text>
          </View>
          <View style={styles.nameBlock}>
            <Text style={[styles.nameText, { color: colors.text }]} numberOfLines={1}>{student.name}</Text>
            <Text style={[styles.rollText, { color: colors.textSecondary }]}>{student.rollNo}</Text>
          </View>
        </View>

        {student.cpi != null && (
          <View style={[styles.cpiBadge, { backgroundColor: cpiStyle.bg }]}>
            <Ionicons name="star" size={11} color={cpiStyle.text} />
            <Text style={[styles.cpiText, { color: cpiStyle.text }]}>{student.cpi.toFixed(2)} CPI</Text>
          </View>
        )}
      </View>

      <View style={styles.chipRow}>
        <View style={[styles.chip, { backgroundColor: colors.surfaceSoft }]}>
          <FontAwesome5 name="graduation-cap" size={10} color={colors.primary} />
          <Text style={[styles.chipText, { color: colors.textSecondary }]}>{student.course}</Text>
        </View>
        <View style={[styles.chip, { backgroundColor: colors.surfaceSoft }]}>
          <FontAwesome5 name="users" size={10} color={colors.emerald} />
          <Text style={[styles.chipText, { color: colors.textSecondary }]}>Sec {student.section}</Text>
        </View>
        <View style={[styles.chip, { backgroundColor: colors.surfaceSoft }]}>
          <Ionicons name="calendar" size={10} color={colors.indigo} />
          <Text style={[styles.chipText, { color: colors.textSecondary }]}>3rd Year</Text>
        </View>
      </View>

      <View style={[styles.contactBox, { backgroundColor: colors.surfaceSoft, borderColor: colors.hairline }]}>
        <View style={styles.phoneLine}>
          <View style={styles.phoneLeft}>
            <Ionicons name="call-outline" size={13} color={colors.textMuted} />
            <Text style={[styles.phoneNum, { color: student.mobile ? colors.primary : colors.textMuted }]}>
              {student.mobile || 'Mobile N/A'}
            </Text>
          </View>

          {cleanPhone ? (
            <View style={styles.actionPillGroup}>
              <TouchableOpacity onPress={handleWhatsApp} style={[styles.waBtn, { backgroundColor: '#10b981' }]} activeOpacity={0.7}>
                <Ionicons name="logo-whatsapp" size={12} color="#ffffff" />
                <Text style={styles.btnLabel}>WhatsApp</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCall} style={[styles.callBtn, { backgroundColor: colors.primary }]} activeOpacity={0.7}>
                <Ionicons name="call" size={12} color="#ffffff" />
                <Text style={styles.btnLabel}>Call</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        {student.email && (
          <View style={styles.emailLine}>
            <Ionicons name="mail-outline" size={13} color={colors.textMuted} />
            <Text style={[styles.emailText, { color: colors.textSecondary }]} numberOfLines={1}>{student.email}</Text>
          </View>
        )}
      </View>

      <View style={styles.footerRow}>
        <TouchableOpacity 
          style={[styles.profileBtn, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}
          onPress={() => onViewDetails && onViewDetails(student)}
          activeOpacity={0.7}
        >
          <Ionicons name="information-circle-outline" size={14} color={colors.primary} />
          <Text style={[styles.profileBtnText, { color: colors.text }]}>Full Profile & Guide Info</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  identityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '800',
  },
  nameBlock: {
    flex: 1,
  },
  nameText: {
    fontSize: 14,
    fontWeight: '700',
  },
  rollText: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  cpiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  cpiText: {
    fontSize: 11,
    fontWeight: '800',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  contactBox: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 10,
    gap: 6,
  },
  phoneLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  phoneLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  phoneNum: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionPillGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  waBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  btnLabel: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  emailLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  emailText: {
    fontSize: 11,
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
  },
  profileBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  profileBtnText: {
    fontSize: 12,
    fontWeight: '700',
  }
});
