import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Header from '../components/Header';
import timetablesData from '../data/timetables.json';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'ALL'];

export default function TimetableScreen() {
  const { colors } = useTheme();
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [selectedYear, setSelectedYear] = useState('3rd Year');
  const [selectedSpec, setSelectedSpec] = useState('ALL');
  const [drilldownSection, setDrilldownSection] = useState(null);

  const sectionsList = useMemo(() => {
    return Object.values(timetablesData).filter(sec => {
      if (selectedYear !== 'ALL' && sec.year !== selectedYear) return false;
      if (selectedSpec !== 'ALL' && sec.specialization !== selectedSpec) return false;
      return true;
    });
  }, [selectedYear, selectedSpec]);

  const activeSectionData = useMemo(() => {
    if (!drilldownSection) return null;
    return timetablesData[drilldownSection] || null;
  }, [drilldownSection]);

  const daysToRender = selectedDay === 'ALL' ? ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] : [selectedDay];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header />

      {drilldownSection && activeSectionData ? (
        // DRILLDOWN VIEW FOR SPECIFIC SECTION
        <View style={styles.drilldownContainer}>
          <View style={[styles.drilldownHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
            <TouchableOpacity 
              onPress={() => setDrilldownSection(null)} 
              style={[styles.backBtn, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={16} color={colors.primary} />
              <Text style={[styles.backBtnText, { color: colors.primary }]}>Back</Text>
            </TouchableOpacity>

            <View style={[styles.badgePill, { backgroundColor: colors.surfaceSoft }]}>
              <Text style={[styles.badgePillText, { color: colors.text }]}>Sec {activeSectionData.sectionLabel || activeSectionData.section}</Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={[styles.secHeroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.secHeroTitle, { color: colors.text }]}>
                {activeSectionData.specialization === 'Data Science' ? 'BCA Data Science' : 'BCA Core'} &bull; {activeSectionData.year}
              </Text>
              <Text style={[styles.secAdvisorText, { color: colors.textSecondary }]}>
                <FontAwesome5 name="user-tie" size={11} color={colors.primary} /> Advisor: <Text style={{ fontWeight: '700', color: colors.text }}>{activeSectionData.advisor || 'Not Assigned'}</Text>
              </Text>
            </View>

            {/* Day Selector in Drilldown */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayScroll}>
              <View style={styles.dayRow}>
                {DAYS.map(day => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayChip,
                      { backgroundColor: selectedDay === day ? colors.primary : colors.card, borderColor: selectedDay === day ? colors.primary : colors.border }
                    ]}
                    onPress={() => setSelectedDay(day)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.dayChipText, { color: selectedDay === day ? '#ffffff' : colors.text }]}>
                      {day === 'ALL' ? 'Full Week' : day}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {daysToRender.map(day => {
              const slots = activeSectionData.schedule[day] || [];
              return (
                <View key={day} style={styles.dayBlock}>
                  <View style={styles.dayTitleRow}>
                    <Ionicons name="calendar-outline" size={14} color={colors.primary} />
                    <Text style={[styles.dayTitle, { color: colors.text }]}>{day}</Text>
                    <Text style={[styles.slotCountBadge, { backgroundColor: colors.surfaceSoft, color: colors.textMuted }]}>
                      {slots.length} Classes
                    </Text>
                  </View>

                  {slots.length === 0 ? (
                    <View style={[styles.emptyBox, { backgroundColor: colors.surfaceSoft }]}>
                      <Text style={[styles.emptyText, { color: colors.textMuted }]}>No scheduled classes on {day}.</Text>
                    </View>
                  ) : (
                    slots.map((slot, idx) => (
                      <View key={idx} style={[styles.slotCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <View style={styles.slotTop}>
                          <View style={[styles.timeBadge, { backgroundColor: colors.primaryLight }]}>
                            <Ionicons name="time-outline" size={12} color={colors.primary} />
                            <Text style={[styles.timeBadgeText, { color: colors.primary }]}>{slot.time}</Text>
                          </View>
                        </View>

                        <Text style={[styles.subjectName, { color: colors.text }]}>{slot.subjectName}</Text>

                        <View style={styles.slotMeta}>
                          <View style={[styles.metaItem, { backgroundColor: colors.surfaceSoft }]}>
                            <FontAwesome5 name="door-open" size={11} color={colors.amber} />
                            <Text style={[styles.metaItemText, { color: colors.text }]}>Room: <Text style={{ fontWeight: '700' }}>{slot.room}</Text></Text>
                          </View>

                          <View style={[styles.metaItem, { backgroundColor: colors.surfaceSoft }]}>
                            <FontAwesome5 name="chalkboard-teacher" size={11} color={colors.emerald} />
                            <Text style={[styles.metaItemText, { color: colors.text }]} numberOfLines={1}>
                              Faculty: <Text style={{ fontWeight: '700' }}>{slot.faculty}</Text>
                            </Text>
                          </View>
                        </View>
                      </View>
                    ))
                  )}
                </View>
              );
            })}
          </ScrollView>
        </View>
      ) : (
        // MAIN SECTIONS LIST VIEW
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Day Selector */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayScroll}>
            <View style={styles.dayRow}>
              {DAYS.map(day => (
                <TouchableOpacity
                  key={day}
                  style={[
                    styles.dayChip,
                    { backgroundColor: selectedDay === day ? colors.primary : colors.card, borderColor: selectedDay === day ? colors.primary : colors.border }
                  ]}
                  onPress={() => setSelectedDay(day)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.dayChipText, { color: selectedDay === day ? '#ffffff' : colors.text }]}>
                    {day === 'ALL' ? 'Full Week' : day}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Specialization Filter */}
          <View style={styles.specFilterRow}>
            {['ALL', 'Data Science', 'General BCA'].map(spec => (
              <TouchableOpacity
                key={spec}
                style={[
                  styles.specChip,
                  { backgroundColor: selectedSpec === spec ? colors.primaryLight : colors.surfaceSoft, borderColor: selectedSpec === spec ? colors.primary : colors.border }
                ]}
                onPress={() => setSelectedSpec(spec)}
                activeOpacity={0.7}
              >
                <Text style={[styles.specChipText, { color: selectedSpec === spec ? colors.primary : colors.textSecondary }]}>
                  {spec === 'ALL' ? 'All Tracks' : spec}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {sectionsList.map(secData => (
            <View key={secData.section} style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionIdentity}>
                  <View style={[styles.secBadgeChip, { backgroundColor: colors.primary }]}>
                    <Text style={styles.secBadgeChipText}>Sec {secData.sectionLabel || secData.section}</Text>
                  </View>
                  <View>
                    <Text style={[styles.secTitle, { color: colors.text }]}>
                      {secData.specialization === 'Data Science' ? 'BCA Data Science' : 'BCA Core'} &bull; {secData.year}
                    </Text>
                    <Text style={[styles.advisorText, { color: colors.textMuted }]}>
                      Advisor: {secData.advisor || 'Not Assigned'}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity 
                  style={[styles.viewSecBtn, { backgroundColor: colors.primary }]}
                  onPress={() => setDrilldownSection(secData.section)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.viewSecBtnText}>View</Text>
                  <Ionicons name="arrow-forward" size={12} color="#ffffff" />
                </TouchableOpacity>
              </View>

              {/* Day preview slots */}
              {daysToRender.slice(0, 1).map(day => {
                const slots = secData.schedule[day] || [];
                return (
                  <View key={day} style={{ marginTop: 10 }}>
                    <Text style={[styles.previewDayLabel, { color: colors.textSecondary }]}>
                      {day} Schedule ({slots.length} Classes)
                    </Text>
                    <View style={styles.previewSlotsRow}>
                      {slots.slice(0, 3).map((s, i) => (
                        <View key={i} style={[styles.miniSlotPill, { backgroundColor: colors.surfaceSoft, borderColor: colors.hairline }]}>
                          <Text style={[styles.miniSlotTime, { color: colors.primary }]}>{s.time}</Text>
                          <Text style={[styles.miniSlotSub, { color: colors.text }]} numberOfLines={1}>{s.subjectName}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                );
              })}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 30,
  },
  drilldownContainer: {
    flex: 1,
  },
  drilldownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  backBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgePillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  secHeroCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  secHeroTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  secAdvisorText: {
    fontSize: 12,
    marginTop: 4,
  },
  dayScroll: {
    marginBottom: 12,
  },
  dayRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  dayChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  specFilterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  specChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  specChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sectionCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  secBadgeChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  secBadgeChipText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
  secTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  advisorText: {
    fontSize: 11,
    marginTop: 1,
  },
  viewSecBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  viewSecBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  previewDayLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
  },
  previewSlotsRow: {
    gap: 6,
  },
  miniSlotPill: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniSlotTime: {
    fontSize: 11,
    fontWeight: '700',
  },
  miniSlotSub: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  dayBlock: {
    marginBottom: 16,
  },
  dayTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  dayTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  slotCountBadge: {
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 'auto',
  },
  emptyBox: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 12,
  },
  slotCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  slotTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  timeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  subjectName: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  slotMeta: {
    gap: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  metaItemText: {
    fontSize: 11,
  }
});
