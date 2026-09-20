import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Header from '../components/Header';

export default function OverviewScreen({ navigation }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.heroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.heroTop}>
            <View style={[styles.heroBadge, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.heroBadgeText, { color: colors.primary }]}>SESSION 2026-2027</Text>
            </View>
            <View style={[styles.pulsePill, { backgroundColor: colors.emeraldBg }]}>
              <View style={[styles.pulseDot, { backgroundColor: colors.emerald }]} />
              <Text style={[styles.pulseText, { color: colors.emerald }]}>Live Schedules Active</Text>
            </View>
          </View>

          <Text style={[styles.heroTitle, { color: colors.text }]}>Department of Computer Applications</Text>
          <Text style={[styles.heroDesc, { color: colors.textSecondary }]}>
            Centralized Academic Intelligence Hub providing verified 3rd-Year student directories, guide allocations, interactive timetable routines, teacher free-slot locators, and real-time room occupancy radars.
          </Text>

          <View style={styles.statsGrid}>
            <View style={[styles.statBox, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
              <Text style={[styles.statNum, { color: colors.primary }]}>600+</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Enrolled Students</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
              <Text style={[styles.statNum, { color: colors.emerald }]}>24</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Faculty Guides</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
              <Text style={[styles.statNum, { color: colors.amber }]}>45</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Halls & Labs</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
              <Text style={[styles.statNum, { color: colors.indigo }]}>100%</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Live Coverage</Text>
            </View>
          </View>
        </View>

        <Text style={[styles.sectionHeading, { color: colors.text }]}>Quick Access Hubs</Text>

        <View style={styles.actionGrid}>
          <TouchableOpacity 
            style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => navigation.navigate('TimetableTab')}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconBox, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="calendar" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.actionTitle, { color: colors.text }]}>Class Timetables</Text>
            <Text style={[styles.actionDesc, { color: colors.textMuted }]}>Complete schedules for BCA Core & Data Science sections</Text>
            <View style={styles.actionArrow}>
              <Text style={[styles.actionArrowText, { color: colors.primary }]}>Open Schedule &rarr;</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => navigation.navigate('BCA3Tab')}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconBox, { backgroundColor: colors.emeraldBg }]}>
              <FontAwesome5 name="user-graduate" size={18} color={colors.emerald} />
            </View>
            <Text style={[styles.actionTitle, { color: colors.text }]}>3rd Year Hub</Text>
            <Text style={[styles.actionDesc, { color: colors.textMuted }]}>Research project guides, CPI metrics, and direct contacts</Text>
            <View style={styles.actionArrow}>
              <Text style={[styles.actionArrowText, { color: colors.emerald }]}>View Students &rarr;</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => navigation.navigate('FacultyTab')}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconBox, { backgroundColor: colors.indigoBg }]}>
              <FontAwesome5 name="chalkboard-teacher" size={18} color={colors.indigo} />
            </View>
            <Text style={[styles.actionTitle, { color: colors.text }]}>Faculty Free Slots</Text>
            <Text style={[styles.actionDesc, { color: colors.textMuted }]}>Find when professors are free for mentoring and doubts</Text>
            <View style={styles.actionArrow}>
              <Text style={[styles.actionArrowText, { color: colors.indigo }]}>Find Free Slots &rarr;</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => navigation.navigate('RoomsTab')}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconBox, { backgroundColor: colors.amberBg }]}>
              <MaterialCommunityIcons name="door-open" size={22} color={colors.amber} />
            </View>
            <Text style={[styles.actionTitle, { color: colors.text }]}>Room Radar Grid</Text>
            <Text style={[styles.actionDesc, { color: colors.textMuted }]}>Live occupancy status across all campus classrooms</Text>
            <View style={styles.actionArrow}>
              <Text style={[styles.actionArrowText, { color: colors.amber }]}>Check Rooms &rarr;</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 30,
  },
  heroCard: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  heroBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  heroBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  pulsePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pulseText: {
    fontSize: 10,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  heroDesc: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  statNum: {
    fontSize: 16,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  actionGrid: {
    gap: 12,
  },
  actionCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  actionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  actionDesc: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 10,
  },
  actionArrow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionArrowText: {
    fontSize: 12,
    fontWeight: '700',
  }
});
