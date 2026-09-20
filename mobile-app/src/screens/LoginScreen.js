import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, SafeAreaView, ActivityIndicator, Alert } from 'react-native';
import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function LoginScreen() {
  const { login } = useAuth();
  const { colors } = useTheme();
  const [username, setUsername] = useState('maakabhosdaaag');
  const [password, setPassword] = useState('maakabhosdaaag');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async () => {
    setErrorMsg('');
    if (!username.trim() || !password.trim()) {
      setErrorMsg('Please enter both username and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await login(username, password);
      if (!res.success) {
        setErrorMsg(res.error || 'Invalid credentials');
      }
    } catch (e) {
      setErrorMsg('Login failed: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: '#0a0b0d' }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Top Hero Visual Banner (Exactly matching Website Left Column) */}
          <View style={styles.heroBanner}>
            <View style={styles.brandRow}>
              <View style={styles.brandLogoBadge}>
                <FontAwesome5 name="graduation-cap" size={18} color="#ffffff" />
              </View>
              <View style={styles.brandTextCol}>
                <Text style={styles.brandMainTitle}>GLA UNIVERSITY</Text>
                <Text style={styles.brandSubTitle}>Department of Computer Engineering & Applications</Text>
              </View>
            </View>

            <View style={styles.leadSection}>
              <View style={styles.portalTagPill}>
                <Ionicons name="shield-checkmark" size={12} color="#60a5fa" />
                <Text style={styles.portalTagText}>Academic Intelligence Portal</Text>
              </View>
              <Text style={styles.heroHeading}>Smarter Campus Operations Starts Here.</Text>
              <Text style={styles.heroDesc}>
                Access complete university timetables, student records, faculty free-slot schedules, and campus infrastructure occupancy.
              </Text>
            </View>

            <View style={styles.statsStrip}>
              <View style={styles.statItem}>
                <Text style={styles.statVal}>601+</Text>
                <Text style={styles.statLbl}>BCA 3rd Yr Records</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statVal}>3.6K+</Text>
                <Text style={styles.statLbl}>University Students</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statVal}>26</Text>
                <Text style={styles.statLbl}>Class Sections</Text>
              </View>
            </View>
          </View>

          {/* Clean Login Form Card (Matching Website Right Column) */}
          <View style={styles.authCard}>
            <View style={styles.cardHeader}>
              <View style={styles.mobileLogoBadge}>
                <FontAwesome5 name="graduation-cap" size={20} color="#ffffff" />
              </View>
              <Text style={styles.cardTitle}>Portal Authentication</Text>
              <Text style={styles.cardSubtitle}>Enter your authorized credentials to access academic records.</Text>
            </View>

            {errorMsg ? (
              <View style={styles.errorAlert}>
                <Ionicons name="alert-circle" size={16} color="#f43f5e" />
                <Text style={styles.errorAlertText}>{errorMsg}</Text>
              </View>
            ) : null}

            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>
                <FontAwesome5 name="user" size={11} color="#94a3b8" /> Username
              </Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter Username"
                  placeholderTextColor="#64748b"
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>
                <FontAwesome5 name="lock" size={11} color="#94a3b8" /> Password
              </Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter Password"
                  placeholderTextColor="#64748b"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                  <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color="#94a3b8" />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity 
              style={styles.signInBtn}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <>
                  <Text style={styles.signInBtnText}>Sign In to Portal</Text>
                  <FontAwesome5 name="arrow-right" size={14} color="#ffffff" style={{ marginLeft: 8 }} />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.cardFooter}>
              <Text style={styles.footerLockText}>
                <FontAwesome5 name="lock" size={10} color="#64748b" /> Secured Academic Session 2026-27
              </Text>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 30,
  },
  heroBanner: {
    padding: 18,
    backgroundColor: '#121316',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#262933',
    marginBottom: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  brandLogoBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#1d4ed8',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1d4ed8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  brandTextCol: {
    flex: 1,
  },
  brandMainTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  brandSubTitle: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94a3b8',
    marginTop: 2,
  },
  leadSection: {
    marginBottom: 16,
  },
  portalTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    marginBottom: 10,
  },
  portalTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#60a5fa',
  },
  heroHeading: {
    fontSize: 19,
    fontWeight: '800',
    color: '#f8fafc',
    lineHeight: 24,
    marginBottom: 6,
  },
  heroDesc: {
    fontSize: 12,
    color: '#cbd5e1',
    lineHeight: 18,
  },
  statsStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1a1c22',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#262933',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statVal: {
    fontSize: 15,
    fontWeight: '900',
    color: '#60a5fa',
  },
  statLbl: {
    fontSize: 9,
    fontWeight: '600',
    color: '#94a3b8',
    marginTop: 2,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#334155',
  },
  authCard: {
    backgroundColor: '#121316',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#262933',
  },
  cardHeader: {
    alignItems: 'center',
    marginBottom: 18,
  },
  mobileLogoBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#1d4ed8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#1d4ed8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
  },
  errorAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
    borderWidth: 1,
    borderColor: '#f43f5e',
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
  },
  errorAlertText: {
    fontSize: 12,
    color: '#f43f5e',
    fontWeight: '600',
    flex: 1,
  },
  fieldBlock: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#cbd5e1',
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1c22',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 48,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#f8fafc',
  },
  eyeBtn: {
    padding: 6,
  },
  signInBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1d4ed8',
    height: 48,
    borderRadius: 10,
    marginTop: 6,
    shadowColor: '#1d4ed8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  signInBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
  cardFooter: {
    marginTop: 16,
    alignItems: 'center',
  },
  footerLockText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  }
});
