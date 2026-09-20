import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

import LoginScreen from '../screens/LoginScreen';
import TimetableScreen from '../screens/TimetableScreen';
import BCA3HubScreen from '../screens/BCA3HubScreen';
import FacultyScreen from '../screens/FacultyScreen';
import UniversalDirScreen from '../screens/UniversalDirScreen';
import RoomRadarScreen from '../screens/RoomRadarScreen';

const Tab = createBottomTabNavigator();

function MainTabNavigator() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.navBg,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      }}
    >
      <Tab.Screen
        name="BCA3Tab"
        component={BCA3HubScreen}
        options={{
          tabBarLabel: '3rd Year',
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="user-graduate" size={17} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="TimetableTab"
        component={TimetableScreen}
        options={{
          tabBarLabel: 'Timetable',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar" size={20} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="FacultyTab"
        component={FacultyScreen}
        options={{
          tabBarLabel: 'Faculty',
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="chalkboard-teacher" size={17} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="StudentsTab"
        component={UniversalDirScreen}
        options={{
          tabBarLabel: 'Students',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="globe-outline" size={20} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="RoomsTab"
        component={RoomRadarScreen}
        options={{
          tabBarLabel: 'Rooms',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="door-open" size={22} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null;

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainTabNavigator /> : <LoginScreen />}
    </NavigationContainer>
  );
}
