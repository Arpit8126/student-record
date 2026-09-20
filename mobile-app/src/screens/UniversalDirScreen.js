import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Header from '../components/Header';
import StudentCard from '../components/StudentCard';
import univStudentsData from '../data/students_all.json';

export default function UniversalDirScreen() {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('ALL');
  const [activeModalStudent, setActiveModalStudent] = useState(null);

  const courses = useMemo(() => {
    const set = new Set(univStudentsData.map(s => s.course).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, []);

  const filteredStudents = useMemo(() => {
    return univStudentsData.filter(s => {
      if (selectedCourse !== 'ALL' && s.course !== selectedCourse) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = (s.name || '').toLowerCase().includes(q);
        const rollMatch = (s.rollNo || '').toLowerCase().includes(q);
        const mobileMatch = (s.mobile || '').includes(q);
        const emailMatch = (s.email || '').toLowerCase().includes(q);
        if (!nameMatch && !rollMatch && !mobileMatch && !emailMatch) return false;
      }
      return true;
    });
  }, [searchQuery, selectedCourse]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header />

      <View style={[styles.filterCard, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={[styles.searchWrapper, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
          <Ionicons name="search-outline" size={16} color={colors.textMuted} style={{ marginRight: 6 }} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search 3.6K+ students by name, roll, phone..."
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

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          <View style={styles.chipRow}>
            {courses.slice(0, 8).map(crs => (
              <TouchableOpacity
                key={crs}
                style={[
                  styles.filterChip,
                  { backgroundColor: selectedCourse === crs ? colors.primary : colors.surfaceSoft, borderColor: selectedCourse === crs ? colors.primary : colors.border }
                ]}
                onPress={() => setSelectedCourse(crs)}
              >
                <Text style={[styles.filterChipText, { color: selectedCourse === crs ? '#ffffff' : colors.textSecondary }]}>
                  {crs === 'ALL' ? 'All Courses' : crs}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      <FlatList
        data={filteredStudents.slice(0, 100)}
        keyExtractor={item => item.rollNo}
        renderItem={({ item }) => (
          <StudentCard student={item} onViewDetails={setActiveModalStudent} />
        )}
        contentContainerStyle={styles.listContent}
        initialNumToRender={15}
        maxToRenderPerBatch={20}
        windowSize={10}
      />

      {/* STUDENT DETAIL MODAL */}
      <Modal visible={!!activeModalStudent} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {activeModalStudent && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={[styles.modalName, { color: colors.text }]}>{activeModalStudent.name}</Text>
                    <Text style={[styles.modalRoll, { color: colors.primary }]}>{activeModalStudent.rollNo}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setActiveModalStudent(null)} style={[styles.modalCloseBtn, { backgroundColor: colors.surfaceSoft }]}>
                    <Ionicons name="close" size={20} color={colors.text} />
                  </TouchableOpacity>
                </View>

                <View style={[styles.detailSection, { backgroundColor: colors.surfaceSoft, borderColor: colors.hairline }]}>
                  <Text style={[styles.sectionTitle, { color: colors.primary }]}>Student Record</Text>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Course:</Text>
                    <Text style={[styles.infoVal, { color: colors.text }]}>{activeModalStudent.course}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Section:</Text>
                    <Text style={[styles.infoVal, { color: colors.text }]}>Section {activeModalStudent.section}</Text>
                  </View>
                  {activeModalStudent.cpi && (
                    <View style={styles.infoRow}>
                      <Text style={[styles.infoLabel, { color: colors.textMuted }]}>CPI Score:</Text>
                      <Text style={[styles.infoVal, { color: colors.emerald, fontWeight: '800' }]}>{activeModalStudent.cpi.toFixed(2)}</Text>
                    </View>
                  )}
                </View>

                <View style={[styles.detailSection, { backgroundColor: colors.surfaceSoft, borderColor: colors.hairline }]}>
                  <Text style={[styles.sectionTitle, { color: colors.amber }]}>Contact Details</Text>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Mobile Phone:</Text>
                    <Text style={[styles.infoVal, { color: colors.primary }]}>{activeModalStudent.mobile || 'N/A'}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Email:</Text>
                    <Text style={[styles.infoVal, { color: colors.textSecondary }]} numberOfLines={1}>{activeModalStudent.email || 'N/A'}</Text>
                  </View>
                </View>

                <TouchableOpacity 
                  style={[styles.modalDoneBtn, { backgroundColor: colors.primary }]}
                  onPress={() => setActiveModalStudent(null)}
                >
                  <Text style={styles.modalDoneText}>Close Profile</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterCard: {
    padding: 12,
    borderBottomWidth: 1,
    gap: 8,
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
  chipScroll: {
    marginVertical: 2,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  listContent: {
    padding: 12,
    paddingBottom: 30,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '80%',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalName: {
    fontSize: 18,
    fontWeight: '900',
  },
  modalRoll: {
    fontSize: 13,
    fontWeight: '700',
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailSection: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    gap: 6,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontSize: 12,
  },
  infoVal: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalDoneBtn: {
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 10,
  },
  modalDoneText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  }
});
