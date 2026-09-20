import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, Modal, ScrollView, Linking } from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Header from '../components/Header';
import StudentCard from '../components/StudentCard';
import bca3Data from '../data/students_bca3.json';

export default function BCA3HubScreen() {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState('ALL');
  const [selectedCourse, setSelectedCourse] = useState('ALL');
  const [sortBy, setSortBy] = useState('roll');
  const [activeModalStudent, setActiveModalStudent] = useState(null);

  // Extract unique sections
  const sections = useMemo(() => {
    const set = new Set(bca3Data.map(s => s.section).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, []);

  const filteredStudents = useMemo(() => {
    return bca3Data.filter(s => {
      if (selectedSection !== 'ALL' && s.section !== selectedSection) return false;
      if (selectedCourse !== 'ALL' && s.course !== selectedCourse) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = (s.name || '').toLowerCase().includes(q);
        const rollMatch = (s.rollNo || '').toLowerCase().includes(q);
        const mobileMatch = (s.mobile || '').includes(q);
        const guideMatch = (s.guideName || '').toLowerCase().includes(q);
        const emailMatch = (s.email || '').toLowerCase().includes(q);
        if (!nameMatch && !rollMatch && !mobileMatch && !guideMatch && !emailMatch) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'cpi') return (b.cpi || 0) - (a.cpi || 0);
      if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
      return (a.rollNo || '').localeCompare(b.rollNo || '');
    });
  }, [searchQuery, selectedSection, selectedCourse, sortBy]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header />

      <View style={[styles.filterCard, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {/* Search Bar */}
        <View style={[styles.searchWrapper, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
          <Ionicons name="search-outline" size={16} color={colors.textMuted} style={{ marginRight: 6 }} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search name, roll, guide, phone..."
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

        {/* Section Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          <View style={styles.chipRow}>
            {sections.map(sec => (
              <TouchableOpacity
                key={sec}
                style={[
                  styles.filterChip,
                  { backgroundColor: selectedSection === sec ? colors.primary : colors.surfaceSoft, borderColor: selectedSection === sec ? colors.primary : colors.border }
                ]}
                onPress={() => setSelectedSection(sec)}
                activeOpacity={0.7}
              >
                <Text style={[styles.filterChipText, { color: selectedSection === sec ? '#ffffff' : colors.textSecondary }]}>
                  {sec === 'ALL' ? 'All Sections' : `Sec ${sec}`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Course Track + Sort Controls */}
        <View style={styles.controlsRow}>
          <View style={styles.coursePills}>
            <TouchableOpacity
              style={[styles.miniPill, { backgroundColor: selectedCourse === 'ALL' ? colors.primaryLight : colors.surfaceSoft }]}
              onPress={() => setSelectedCourse('ALL')}
            >
              <Text style={[styles.miniPillText, { color: selectedCourse === 'ALL' ? colors.primary : colors.textMuted }]}>All Tracks</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.miniPill, { backgroundColor: selectedCourse === 'BCA (DS)' ? colors.primaryLight : colors.surfaceSoft }]}
              onPress={() => setSelectedCourse('BCA (DS)')}
            >
              <Text style={[styles.miniPillText, { color: selectedCourse === 'BCA (DS)' ? colors.primary : colors.textMuted }]}>Data Science</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.sortBtn, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}
            onPress={() => setSortBy(sortBy === 'roll' ? 'cpi' : sortBy === 'cpi' ? 'name' : 'roll')}
          >
            <Ionicons name="swap-vertical" size={12} color={colors.primary} />
            <Text style={[styles.sortBtnText, { color: colors.text }]}>
              {sortBy === 'roll' ? 'Roll' : sortBy === 'cpi' ? 'CPI' : 'Name'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={filteredStudents}
        keyExtractor={item => item.rollNo}
        renderItem={({ item }) => (
          <StudentCard student={item} onViewDetails={setActiveModalStudent} />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={[styles.emptyContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="school-outline" size={36} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No students found</Text>
            <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>Try adjusting your search query or section filter.</Text>
          </View>
        }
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
                  <Text style={[styles.sectionTitle, { color: colors.primary }]}>Academic Profile</Text>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Course / Degree:</Text>
                    <Text style={[styles.infoVal, { color: colors.text }]}>{activeModalStudent.course}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Section & Year:</Text>
                    <Text style={[styles.infoVal, { color: colors.text }]}>Section {activeModalStudent.section} (3rd Year, Sem V)</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Cumulative CPI:</Text>
                    <Text style={[styles.infoVal, { color: colors.emerald, fontWeight: '800' }]}>
                      {activeModalStudent.cpi ? `${activeModalStudent.cpi.toFixed(2)} / 10.0` : 'N/A'}
                    </Text>
                  </View>
                </View>

                {activeModalStudent.guideName && (
                  <View style={[styles.detailSection, { backgroundColor: colors.surfaceSoft, borderColor: colors.hairline }]}>
                    <Text style={[styles.sectionTitle, { color: colors.indigo }]}>Research Project Guide</Text>
                    <View style={styles.infoRow}>
                      <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Allocated Guide:</Text>
                      <Text style={[styles.infoVal, { color: colors.text, fontWeight: '700' }]}>{activeModalStudent.guideName}</Text>
                    </View>
                    {activeModalStudent.guideDesignation && (
                      <View style={styles.infoRow}>
                        <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Designation:</Text>
                        <Text style={[styles.infoVal, { color: colors.textSecondary }]}>{activeModalStudent.guideDesignation}</Text>
                      </View>
                    )}
                    {activeModalStudent.projectGroup && (
                      <View style={styles.infoRow}>
                        <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Project Group:</Text>
                        <Text style={[styles.infoVal, { color: colors.text }]}>{activeModalStudent.projectGroup}</Text>
                      </View>
                    )}
                  </View>
                )}

                <View style={[styles.detailSection, { backgroundColor: colors.surfaceSoft, borderColor: colors.hairline }]}>
                  <Text style={[styles.sectionTitle, { color: colors.amber }]}>Contact Information</Text>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Mobile Phone:</Text>
                    <Text style={[styles.infoVal, { color: colors.primary }]}>{activeModalStudent.mobile || 'N/A'}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Official Email:</Text>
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
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coursePills: {
    flexDirection: 'row',
    gap: 6,
  },
  miniPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  miniPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  sortBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  listContent: {
    padding: 12,
    paddingBottom: 30,
  },
  emptyContainer: {
    padding: 24,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 8,
  },
  emptyDesc: {
    fontSize: 12,
    marginTop: 4,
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
