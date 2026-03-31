import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MyItemsScreen from './MyItemsScreen';
import UploadScreen from './UploadScreen';
import NotificationsScreen from './NotificationsScreen';
import ProfileScreen from '../receiver/ProfileScreen'; // Reuse profile screen
import EditProfileScreen from '../receiver/EditProfileScreen'; // Reuse edit profile
import ChatScreen from '../ChatScreen';
import RatingScreen from '../RatingScreen';
import LeaderboardScreen from '../LeaderboardScreen';
import BadgesScreen from '../BadgesScreen';
import DonationScreen from '../DonationScreen';
import { useTheme } from '../../theme/ThemeContext';

const Tab = createBottomTabNavigator();
const ProfileStack = createNativeStackNavigator();
const MyItemsStack = createNativeStackNavigator();
const CommunityStack = createNativeStackNavigator();

function MyItemsStackScreen() {
  return (
    <MyItemsStack.Navigator>
      <MyItemsStack.Screen 
        name="MyItemsList" 
        component={MyItemsScreen}
        options={{ headerShown: false }}
      />
      <MyItemsStack.Screen 
        name="Chat" 
        component={ChatScreen}
        options={{ headerShown: false }}
      />
      <MyItemsStack.Screen 
        name="Rating" 
        component={RatingScreen}
        options={{ headerShown: false }}
      />
    </MyItemsStack.Navigator>
  );
}

function CommunityStackScreen() {
  return (
    <CommunityStack.Navigator>
      <CommunityStack.Screen 
        name="Leaderboard" 
        component={LeaderboardScreen}
        options={{ headerShown: false }}
      />
      <CommunityStack.Screen 
        name="Badges" 
        component={BadgesScreen}
        options={{ headerShown: false }}
      />
      <CommunityStack.Screen 
        name="Donations" 
        component={DonationScreen}
        options={{ headerShown: false }}
      />
    </CommunityStack.Navigator>
  );
}

function ProfileStackScreen() {
  return (
    <ProfileStack.Navigator>
      <ProfileStack.Screen 
        name="ProfileHome" 
        component={ProfileScreen}
        options={{ headerShown: false }}
      />
      <ProfileStack.Screen 
        name="EditProfile" 
        component={EditProfileScreen}
        options={{ title: 'Edit Profile' }}
      />
    </ProfileStack.Navigator>
  );
}

export default function DonorTabs() {
  const { theme, isDark } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.cardBackground,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="MyItems"
        component={MyItemsStackScreen}
        options={{
          tabBarLabel: 'My Items',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size }}>📦</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Upload"
        component={UploadScreen}
        options={{
          tabBarLabel: 'Upload',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size }}>➕</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          tabBarLabel: 'Notifications',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size }}>🔔</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Community"
        component={CommunityStackScreen}
        options={{
          tabBarLabel: 'Community',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size }}>🌟</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStackScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size }}>👤</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
