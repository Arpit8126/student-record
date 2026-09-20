import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, TextInput } from 'react-native';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Header from '../components/Header';
import roomsData from '../data/rooms.json';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'
];

export default function RoomRadarScreen() {
  const { colors } = useTheme();
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [selectedTime, setSelectedTime] = useState('10:30');
  const [roomFilter, setRoomFilter] = useState('');
  const [drilldownRoom, setDrilldownRoom] = useState(null);

  const isTimeInSlot = (targetTime, slotRange) => {
    if (!slotRange) return false;
    const parts = slotRange.split('-');
    if (parts.length !== 2) return false;
    const parseMins = (t) => {
      const [h, m] = t.trim().split(':').map(Number);
      return h * 60 + (m || 0);
    };
    const targetMins = parseMins(targetTime);
    let startMins = parseMins(parts[0]);
    let endMins = parseMins(parts[1]);
    if (startMins < 420) startMins += 720;
    if (endMins < 480) endMins += 720;
    return targetMins >= startMins && targetMins < endMins;
  };

  const roomsList = useMemo(() => {
    return Object.keys(roomsData).sort((a, b) => {
      const numA = parseInt(a, 10);
      const numB = parseInt(b, 10);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      return a.localeCompare(b);
    });
  }, []);

  const roomCardsData = useMemo(() => {
    return roomsList.map(room => {
      const schedule = roomsData[room][selectedDay] || [];
      const activeClass = schedule.find(s => isTimeInSlot(selectedTime, s.time));
      const isOccupied = !!activeClass;

      return {
        room,
        isOccupied,
        activeClass,
        totalClasses: schedule.length,
        schedule
      };
    }).filter(r => {
      if (roomFilter.trim()) {
        return r.room.toLowerCase().includes(roomFilter.toLowerCase().trim());
      }
      return true;
    });
  }, [roomsList, selectedDay, selectedTime, roomFilter]);

  const stats = useMemo(() => {
    const total = roomCardsData.length;
    const occupied = roomCardsData.filter(r => r.isOccupied).length;
    const vacant = total - occupied;
    return { total, occupied, vacant };
  }, [roomCardsData]);

  const activeRoomDetail = useMemo(() => {
    if (!drilldownRoom) return null;
    return {
      room: drilldownRoom,
      data: roomsData[drilldownRoom] || {}
    };
  }, [drilldownRoom]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header />

      {drilldownRoom && activeRoomDetail ? (
        // DRILLDOWN VIEW FOR SPECIFIC ROOM
        <View style={styles.drilldownContainer}>
          <View style={[styles.drilldownHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
            <TouchableOpacity 
              onPress={() => setDrilldownRoom(null)} 
              style={[styles.backBtn, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={16} color={colors.primary} />
              <Text style={[styles.backBtnText, { color: colors.primary }]}>Back</Text>
            </TouchableOpacity>

            <View style={[styles.roomBadgePill, { backgroundColor: colors.surfaceSoft }]}>
              <FontAwesome5 name="door-open" size={12} color={colors.primary} />
              <Text style={[styles.roomBadgeText, { color: colors.text }]}>Room {drilldownRoom}</Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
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
                  >
                    <Text style={[styles.dayChipText, { color: selectedDay === day ? '#ffffff' : colors.text }]}>{day}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Text style={[styles.sectionTitle, { color: colors.text }]}>Daily Class Routine ({selectedDay})</Text>

            {(() => {
              const daySchedule = activeRoomDetail.data[selectedDay] || [];
              if (daySchedule.length === 0) {
                return (
                  <View style={[styles.emptyBox, { backgroundColor: colors.surfaceSoft }]}>
                    <Ionicons name="checkmark-circle-outline" size={32} color={colors.emerald} />
                    <Text style={[styles.emptyTitle, { color: colors.text }]}>Room is VACANT all day</Text>
                    <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>No lectures scheduled on {selectedDay}. Free for student study groups.</Text>
                  </View>
                );
              }

              return daySchedule.map((cls, idx) => (
                <View key={idx} style={[styles.roomSlotCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.roomSlotTop}>
                    <View style={[styles.timePill, { backgroundColor: colors.primaryLight }]}>
                      <Ionicons name="time-outline" size={12} color={colors.primary} />
                      <Text style={[styles.timePillText, { color: colors.primary }]}>{cls.time}</Text>
                    </View>
                    <View style={[styles.secPill, { backgroundColor: colors.surfaceSoft }]}>
                      <Text style={[styles.secPillText, { color: colors.textSecondary }]}>Sec {cls.section}</Text>
                    </View>
                  </View>

                  <Text style={[styles.roomSlotSub, { color: colors.text }]}>{cls.subject}</Text>
                  <Text style={[styles.roomSlotFac, { color: colors.primary }]}>
                    <FontAwesome5 name="chalkboard-teacher" size={11} /> {cls.faculty}
                  </Text>
                </View>
              ));
            })()}
          </ScrollView>
        </View>
      ) : (
        // MAIN ROOM RADAR GRID
        <View style={{ flex: 1 }}>
          <View style={[styles.radarControls, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
            {/* Search room */}
            <View style={[styles.searchWrapper, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
              <Ionicons name="search-outline" size={16} color={colors.textMuted} style={{ marginRight: 6 }} />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                placeholder="Filter room (e.g. 327, Lab, 301)..."
                placeholderTextColor={colors.textMuted}
                value={roomFilter}
                onChangeText={setRoomFilter}
              />
            </View>

            {/* Day and Time selectors */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 4 }}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {DAYS.map(day => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.miniDayChip,
                      { backgroundColor: selectedDay === day ? colors.primary : colors.surfaceSoft }
                    ]}
                    onPress={() => setSelectedDay(day)}
                  >
                    <Text style={[styles.miniDayText, { color: selectedDay === day ? '#ffffff' : colors.textSecondary }]}>{day}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {TIME_SLOTS.map(t => (
                  <TouchableOpacity
                    key={t}
                    style={[
                      styles.timeChip,
                      { backgroundColor: selectedTime === t ? colors.primary : colors.surfaceSoft }
                    ]}
                    onPress={() => setSelectedTime(t)}
                  >
                    <Text style={[styles.timeChipText, { color: selectedTime === t ? '#ffffff' : colors.textSecondary }]}>
                      {t}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Live stats summary */}
            <View style={styles.statsSummaryRow}>
              <View style={[styles.kpiBox, { backgroundColor: colors.surfaceSoft }]}>
                <Text style={[styles.kpiNum, { color: colors.emerald }]}>{stats.vacant}</Text>
                <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Vacant</Text>
              </View>
              <View style={[styles.kpiBox, { backgroundColor: colors.surfaceSoft }]}>
                <Text style={[styles.kpiNum, { color: colors.rose }]}>{stats.occupied}</Text>
                <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Occupied</Text>
              </View>
              <View style={[styles.kpiBox, { backgroundColor: colors.surfaceSoft }]}>
                <Text style={[styles.kpiNum, { color: colors.primary }]}>{stats.total}</Text>
                <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Rooms</Text>
              </View>
            </View>
          </View>

          <FlatList
            data={roomCardsData}
            keyExtractor={item => item.room}
            numColumns={2}
            columnWrapperStyle={{ gap: 10 }}
            contentContainerStyle={styles.gridContent}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.roomGridCard,
                  { backgroundColor: colors.card, borderColor: item.isOccupied ? colors.rose : colors.emerald }
                ]}
                onPress={() => setDrilldownRoom(item.room)}
                activeOpacity={0.7}
              >
                <View style={styles.roomCardTop}>
                  <Text style={[styles.roomNum, { color: colors.text }]}>Room {item.room}</Text>
                  <View style={[styles.statusDot, { backgroundColor: item.isOccupied ? colors.rose : colors.emerald }]} />
                </View>

                {item.isOccupied ? (
                  <View style={styles.occupiedInfo}>
                    <Text style={[styles.occupiedStatusText, { color: colors.rose }]}>OCCUPIED</Text>
                    <Text style={[styles.activeSubjectText, { color: colors.text }]} numberOfLines={2}>
                      {item.activeClass.subject}
                    </Text>
                    <Text style={[styles.activeTeacherText, { color: colors.primary }]} numberOfLines={1}>
                      {item.activeClass.faculty}
                    </Text>
                    <Text style={[styles.activeSecText, { color: colors.textMuted }]}>
                      Sec {item.activeClass.section} &bull; {item.activeClass.time}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.vacantInfo}>
                    <Text style={[styles.vacantStatusText, { color: colors.emerald }]}>AVAILABLE / FREE</Text>
                    <Text style={[styles.vacantDesc, { color: colors.textMuted }]}>
                      No class at {selectedTime}
                    </Text>
                    <Text style={[styles.dailyClassesText, { color: colors.textSecondary }]}>
                      {item.totalClasses} classes today
                    </Text>
                  </View>
                )}

                <View style={[styles.cardFooter, { borderTopColor: colors.hairline }]}>
                  <Text style={[styles.inspectText, { color: colors.primary }]}>View Schedule &rarr;</Text>
                </View>
              </TouchableOpacity>
            )}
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
  radarControls: {
    padding: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
  },
  miniDayChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  miniDayText: {
    fontSize: 10,
    fontWeight: '700',
  },
  timeChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  timeChipText: {
    fontSize: 10,
    fontWeight: '700',
  },
  statsSummaryRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  kpiBox: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  kpiNum: {
    fontSize: 14,
    fontWeight: '900',
  },
  kpiLabel: {
    fontSize: 9,
    fontWeight: '600',
  },
  gridContent: {
    padding: 12,
    paddingBottom: 30,
  },
  roomGridCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    marginBottom: 10,
    justifyContent: 'space-between',
    minHeight: 140,
  },
  roomCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  roomNum: {
    fontSize: 13,
    fontWeight: '900',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  occupiedInfo: {
    gap: 2,
  },
  occupiedStatusText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  activeSubjectText: {
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 14,
  },
  activeTeacherText: {
    fontSize: 10,
    fontWeight: '600',
  },
  activeSecText: {
    fontSize: 9,
  },
  vacantInfo: {
    gap: 2,
  },
  vacantStatusText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  vacantDesc: {
    fontSize: 10,
  },
  dailyClassesText: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
  },
  cardFooter: {
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
  },
  inspectText: {
    fontSize: 10,
    fontWeight: '700',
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
  roomBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  roomBadgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 30,
  },
  dayScroll: {
    marginBottom: 12,
  },
  dayRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dayChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  dayChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
  },
  emptyBox: {
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 8,
  },
  emptyDesc: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  roomSlotCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  roomSlotTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  timePillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  secPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  secPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  roomSlotSub: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  roomSlotFac: {
    fontSize: 11,
    fontWeight: '600',
  }
});
