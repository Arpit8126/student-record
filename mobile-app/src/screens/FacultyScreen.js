import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, FlatList, Linking, Alert } from 'react-native';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Header from '../components/Header';
import facultyData from '../data/faculty.json';

const ALL_SLOTS = [
  '08:30-09:30', '09:30-10:30', '10:30-11:30', '11:30-12:30',
  '12:30-01:30', '01:30-02:30', '02:30-03:30', '03:30-04:30', '04:30-05:30'
];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function FacultyScreen() {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [drilldownFaculty, setDrilldownFaculty] = useState(null);

  const filteredFaculty = useMemo(() => {
    return facultyData.filter(f => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = (f.name || '').toLowerCase().includes(q);
        const desMatch = (f.designation || '').toLowerCase().includes(q);
        const cabinMatch = (f.cabin || '').toLowerCase().includes(q);
        const phoneMatch = (f.phone || '').includes(q);
        if (!nameMatch && !desMatch && !cabinMatch && !phoneMatch) return false;
      }
      return true;
    });
  }, [searchQuery]);

  const getFacultyInitials = (name) => {
    return (name || '').replace(/Dr\.|Mr\.|Ms\.|Prof\./gi, '').trim().split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  };

  const getFreeSlotsForDay = (fac, day) => {
    const dayClasses = fac.schedule ? fac.schedule[day] || [] : [];
    const busyTimes = dayClasses.map(c => c.time);
    return ALL_SLOTS.filter(slot => !busyTimes.some(bt => bt.includes(slot.split('-')[0]) || slot.includes(bt.split('-')[0])));
  };

  const activeFacData = useMemo(() => {
    if (!drilldownFaculty) return null;
    return facultyData.find(f => f.id === drilldownFaculty) || null;
  }, [drilldownFaculty]);

  const handleWhatsApp = (phone) => {
    const clean = phone ? phone.replace(/\D/g, '') : '';
    if (!clean) return;
    Linking.openURL(`whatsapp://send?phone=91${clean}`).catch(() => {
      Linking.openURL(`https://wa.me/91${clean}`);
    });
  };

  const handleCall = (phone) => {
    const clean = phone ? phone.replace(/\D/g, '') : '';
    if (!clean) return;
    Linking.openURL(`tel:${clean}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header />

      {drilldownFaculty && activeFacData ? (
        // DRILLDOWN VIEW FOR SINGLE FACULTY MEMBER
        <View style={styles.drilldownContainer}>
          <View style={[styles.drilldownHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
            <TouchableOpacity 
              onPress={() => setDrilldownFaculty(null)} 
              style={[styles.backBtn, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={16} color={colors.primary} />
              <Text style={[styles.backBtnText, { color: colors.primary }]}>Back</Text>
            </TouchableOpacity>

            <Text style={[styles.facHeaderName, { color: colors.text }]} numberOfLines={1}>{activeFacData.name}</Text>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Profile Hero Card */}
            <View style={[styles.profileHeroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.profileTopRow}>
                <View style={[styles.facAvatarLarge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.facAvatarTextLarge}>{getFacultyInitials(activeFacData.name)}</Text>
                </View>
                <View style={styles.facNameBox}>
                  <Text style={[styles.facNameLarge, { color: colors.text }]}>{activeFacData.name}</Text>
                  <Text style={[styles.facDesLarge, { color: colors.primary }]}>{activeFacData.designation}</Text>
                  <Text style={[styles.facCabinText, { color: colors.textMuted }]}>
                    <Ionicons name="location-outline" size={12} /> Cabin: <Text style={{ color: colors.textSecondary, fontWeight: '700' }}>{activeFacData.cabin || 'Department Block'}</Text>
                  </Text>
                </View>
              </View>

              {activeFacData.phone ? (
                <View style={styles.contactRow}>
                  <TouchableOpacity onPress={() => handleWhatsApp(activeFacData.phone)} style={[styles.contactPill, { backgroundColor: '#10b981' }]} activeOpacity={0.7}>
                    <Ionicons name="logo-whatsapp" size={14} color="#ffffff" />
                    <Text style={styles.contactPillText}>WhatsApp</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleCall(activeFacData.phone)} style={[styles.contactPill, { backgroundColor: colors.primary }]} activeOpacity={0.7}>
                    <Ionicons name="call" size={14} color="#ffffff" />
                    <Text style={styles.contactPillText}>Call ({activeFacData.phone})</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
            </View>

            {/* Weekly Routine Schedules */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Weekly Teaching & Free Routine</Text>

            {DAYS.map(day => {
              const dayClasses = activeFacData.schedule ? activeFacData.schedule[day] || [] : [];
              const freeSlots = getFreeSlotsForDay(activeFacData, day);

              return (
                <View key={day} style={[styles.dayRoutineCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.dayRoutineHeader}>
                    <Text style={[styles.dayRoutineTitle, { color: colors.text }]}>{day}</Text>
                    <View style={[styles.classCountPill, { backgroundColor: colors.surfaceSoft }]}>
                      <Text style={[styles.classCountText, { color: colors.primary }]}>{dayClasses.length} Scheduled Classes</Text>
                    </View>
                  </View>

                  {/* Scheduled classes */}
                  {dayClasses.length > 0 ? (
                    <View style={styles.classesList}>
                      {dayClasses.map((cls, idx) => (
                        <View key={idx} style={[styles.classItem, { backgroundColor: colors.surfaceSoft, borderColor: colors.hairline }]}>
                          <View style={styles.classItemTop}>
                            <Text style={[styles.classTime, { color: colors.primary }]}>{cls.time}</Text>
                            <Text style={[styles.classRoom, { color: colors.amber }]}>Room {cls.room}</Text>
                          </View>
                          <Text style={[styles.classSubject, { color: colors.text }]}>{cls.subject}</Text>
                          <Text style={[styles.classSec, { color: colors.textMuted }]}>Section: {cls.section}</Text>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text style={[styles.noClassesText, { color: colors.emerald }]}>✓ No classes scheduled on {day} (Fully available for student research/mentoring).</Text>
                  )}

                  {/* Free slots */}
                  {freeSlots.length > 0 && (
                    <View style={styles.freeSlotsBox}>
                      <Text style={[styles.freeSlotsTitle, { color: colors.emerald }]}>Available Free Slots ({day}):</Text>
                      <View style={styles.freeSlotsPillsRow}>
                        {freeSlots.slice(0, 4).map((slot, i) => (
                          <View key={i} style={[styles.freeSlotChip, { backgroundColor: colors.emeraldBg, borderColor: colors.emerald }]}>
                            <Text style={[styles.freeSlotChipText, { color: colors.emerald }]}>{slot}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>
        </View>
      ) : (
        // MAIN FACULTY DIRECTORY LIST
        <View style={{ flex: 1 }}>
          <View style={[styles.searchHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
            <View style={[styles.searchWrapper, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
              <Ionicons name="search-outline" size={16} color={colors.textMuted} style={{ marginRight: 6 }} />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                placeholder="Search teacher by name, designation, cabin..."
                placeholderTextColor={colors.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={16} color={colors.textMuted} />
                </TouchableOpacity>
              ) : null}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {DAYS.map(day => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayChip,
                      { backgroundColor: selectedDay === day ? colors.primary : colors.surfaceSoft, borderColor: selectedDay === day ? colors.primary : colors.border }
                    ]}
                    onPress={() => setSelectedDay(day)}
                  >
                    <Text style={[styles.dayChipText, { color: selectedDay === day ? '#ffffff' : colors.textSecondary }]}>{day}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <FlatList
            data={filteredFaculty}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => {
              const freeSlots = getFreeSlotsForDay(item, selectedDay);
              const totalClasses = Object.values(item.schedule || {}).reduce((s, l) => s + l.length, 0);

              return (
                <View style={[styles.facCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.facCardTop}>
                    <View style={[styles.facAvatar, { backgroundColor: colors.primaryLight }]}>
                      <Text style={[styles.facAvatarText, { color: colors.primary }]}>{getFacultyInitials(item.name)}</Text>
                    </View>
                    <View style={styles.facInfo}>
                      <Text style={[styles.facName, { color: colors.text }]}>{item.name}</Text>
                      <Text style={[styles.facDes, { color: colors.primary }]}>{item.designation}</Text>
                      <Text style={[styles.facCabin, { color: colors.textMuted }]}>
                        Cabin: {item.cabin || 'Department Faculty Block'} &bull; {totalClasses} Weekly Classes
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.freeSlotRow, { backgroundColor: colors.surfaceSoft, borderColor: colors.hairline }]}>
                    <Text style={[styles.freeSlotLabel, { color: colors.textSecondary }]}>Free Slots ({selectedDay}):</Text>
                    <View style={styles.freeSlotPills}>
                      {freeSlots.slice(0, 3).map((slot, i) => (
                        <View key={i} style={[styles.miniFreePill, { backgroundColor: colors.emeraldBg }]}>
                          <Text style={[styles.miniFreeText, { color: colors.emerald }]}>{slot.split('-')[0]}</Text>
                        </View>
                      ))}
                      {freeSlots.length > 3 && (
                        <Text style={[styles.moreText, { color: colors.textMuted }]}>+{freeSlots.length - 3} more</Text>
                      )}
                    </View>
                  </View>

                  <View style={styles.facActionsRow}>
                    <TouchableOpacity
                      style={[styles.inspectBtn, { backgroundColor: colors.primary }]}
                      onPress={() => setDrilldownFaculty(item.id)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.inspectBtnText}>View Full Routine & Free Slots</Text>
                      <Ionicons name="arrow-forward" size={13} color="#ffffff" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchHeader: {
    padding: 12,
    borderBottomWidth: 1,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
  },
  dayChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  dayChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  listContent: {
    padding: 12,
    paddingBottom: 30,
  },
  facCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  facCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  facAvatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  facAvatarText: {
    fontSize: 15,
    fontWeight: '800',
  },
  facInfo: {
    flex: 1,
  },
  facName: {
    fontSize: 14,
    fontWeight: '800',
  },
  facDes: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 1,
  },
  facCabin: {
    fontSize: 11,
    marginTop: 2,
  },
  freeSlotRow: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  freeSlotLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  freeSlotPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  miniFreePill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  miniFreeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  moreText: {
    fontSize: 10,
  },
  facActionsRow: {
    flexDirection: 'row',
  },
  inspectBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
  },
  inspectBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  drilldownContainer: {
    flex: 1,
  },
  drilldownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  backBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  facHeaderName: {
    fontSize: 14,
    fontWeight: '800',
    flex: 1,
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 30,
  },
  profileHeroCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  profileTopRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  facAvatarLarge: {
    width: 50,
    height: 50,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  facAvatarTextLarge: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
  },
  facNameBox: {
    flex: 1,
  },
  facNameLarge: {
    fontSize: 16,
    fontWeight: '800',
  },
  facDesLarge: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  facCabinText: {
    fontSize: 11,
    marginTop: 2,
  },
  contactRow: {
    flexDirection: 'row',
    gap: 8,
  },
  contactPill: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
  },
  contactPillText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 10,
  },
  dayRoutineCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  dayRoutineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dayRoutineTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  classCountPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  classCountText: {
    fontSize: 11,
    fontWeight: '700',
  },
  classesList: {
    gap: 8,
    marginBottom: 10,
  },
  classItem: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  classItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  classTime: {
    fontSize: 11,
    fontWeight: '700',
  },
  classRoom: {
    fontSize: 11,
    fontWeight: '800',
  },
  classSubject: {
    fontSize: 12,
    fontWeight: '700',
  },
  classSec: {
    fontSize: 11,
    marginTop: 2,
  },
  noClassesText: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  freeSlotsBox: {
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  freeSlotsTitle: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  freeSlotsPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  freeSlotChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  freeSlotChipText: {
    fontSize: 10,
    fontWeight: '700',
  }
});
