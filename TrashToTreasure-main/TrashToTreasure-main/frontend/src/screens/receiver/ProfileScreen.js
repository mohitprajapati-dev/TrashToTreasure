import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Switch } from 'react-native';
import OptimizedImage from '../../components/OptimizedImage';
import { AuthContext } from '../../auth/AuthContext';
import { useTheme, spacing, borderRadius, typography, shadows } from '../../theme/ThemeContext';
import ReanimatedButton from '../../components/ReanimatedButton';
import { SlideInView } from '../../components/ReanimatedComponents';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useContext(AuthContext);
  const { theme, isDark, toggleTheme } = useTheme();

  const ProfileItem = ({ icon, label, value, showBorder = true }) => (
    <View style={[styles.profileItem, showBorder && { borderBottomWidth: 1, borderBottomColor: theme.border }]}>
      <View style={styles.profileItemLeft}>
        <Text style={styles.profileIcon}>{icon}</Text>
        <Text style={[styles.profileLabel, { color: theme.textSecondary }]}>{label}</Text>
      </View>
      <Text style={[styles.profileValue, { color: theme.text }]}>{value}</Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.primary }]}>
          <SlideInView from="top" delay={0}>
            <View style={styles.avatarContainer}>
              {user?.profile_picture ? (
                <OptimizedImage source={{ uri: user.profile_picture }} style={styles.avatarImage} resizeMode="cover" />
              ) : (
                <View style={[styles.avatarPlaceholder, { backgroundColor: 'rgba(255,255,255,0.3)' }]}>
                  <Text style={styles.avatar}>👤</Text>
                </View>
              )}
            </View>
          </SlideInView>
          <Text style={styles.username}>{user?.username}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {user?.role === 'receiver' ? '🎁 Receiver' : '📦 Donor'}
            </Text>
          </View>
        </View>

        {/* Eco Points Card with Gradient */}
        <SlideInView from="left" delay={100}>
          <View style={[styles.ecoPointsCard, { backgroundColor: theme.cardBackground }] }>
            <Text style={[styles.ecoPointsLabel, { color: theme.primary }]}>Total Eco Points</Text>
            <Text style={[styles.ecoPointsValue, { color: theme.primary }]}>
              🌟 {user?.eco_points || 0}
            </Text>
            <Text style={[styles.ecoPointsSubtext, { color: theme.textSecondary }]}>
              Keep collecting to unlock rewards!
            </Text>
          </View>
        </SlideInView>

        {/* Profile Info */}
        <SlideInView from="right" delay={200}>
          <View style={[styles.section, { backgroundColor: theme.cardBackground }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Account Information</Text>
            <ProfileItem icon="👤" label="Username" value={user?.username || 'N/A'} />
            <ProfileItem icon="📧" label="Email" value={user?.email || 'Not provided'} />
            <ProfileItem icon="📍" label="Address" value={user?.address || 'Not provided'} />
            <ProfileItem icon="🎭" label="Role" value={user?.role || 'N/A'} showBorder={false} />
          </View>
        </SlideInView>

        {/* Settings */}
        <View style={[styles.section, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Settings</Text>
          <View style={[styles.profileItem, { borderBottomWidth: 0 }]}>
            <View style={styles.profileItemLeft}>
              <Text style={styles.profileIcon}>{isDark ? '🌙' : '☀️'}</Text>
              <Text style={[styles.profileLabel, { color: theme.textSecondary }]}>Dark Mode</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#767577', true: theme.primary }}
              thumbColor={isDark ? '#f4f3f4' : '#f4f3f4'}
            />
          </View>
        </View>

        {/* Community Quick Links */}
        <View style={[styles.section, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Community</Text>
          <TouchableOpacity
            style={[styles.profileItem, { borderBottomWidth: 1, borderBottomColor: theme.border }]}
            onPress={() => navigation.navigate('Community', { screen: 'Leaderboard' })}
          >
            <View style={styles.profileItemLeft}>
              <Text style={styles.profileIcon}>🏆</Text>
              <Text style={[styles.profileLabel, { color: theme.text }]}>Leaderboard</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.profileItem, { borderBottomWidth: 1, borderBottomColor: theme.border }]}
            onPress={() => navigation.navigate('Community', { screen: 'Badges' })}
          >
            <View style={styles.profileItemLeft}>
              <Text style={styles.profileIcon}>🏅</Text>
              <Text style={[styles.profileLabel, { color: theme.text }]}>My Badges</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.profileItem, { borderBottomWidth: 0 }]}
            onPress={() => navigation.navigate('Community', { screen: 'Donations' })}
          >
            <View style={styles.profileItemLeft}>
              <Text style={styles.profileIcon}>🌍</Text>
              <Text style={[styles.profileLabel, { color: theme.text }]}>Donate Points</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Actions */}
        <SlideInView from="bottom" delay={400}>
          <View style={styles.actionsContainer}>
            <ReanimatedButton
              title={user?.email && user?.address ? '✏️ Edit Profile' : '✅ Complete Profile'}
              onPress={() => navigation.navigate('EditProfile')}
              variant="primary"
              size="lg"
              fullWidth
              style={styles.actionButton}
            />
            <ReanimatedButton
              title="🚪 Logout"
              onPress={logout}
              variant="outline"
              size="lg"
              fullWidth
              style={styles.actionButton}
              textStyle={{ color: theme.error }}
            />
          </View>
        </SlideInView>

        {/* App Info */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>
            TrashToTreasure v1.0.0
          </Text>
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>
            Turn waste into worth ♻️
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: spacing.xl,
    alignItems: 'center',
    ...shadows.lg,
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: spacing.lg,
    ...shadows.xl,
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  avatar: {
    fontSize: 56,
  },
  username: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  roleBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleBadgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  ecoPointsCard: {
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    padding: spacing.xl,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    ...shadows.lg,
  },
  ecoPointsLabel: {
    ...typography.bodySmall,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  ecoPointsValue: {
    ...typography.h1,
    fontWeight: '800',
    marginBottom: spacing.sm,
  },
  ecoPointsSubtext: {
    ...typography.caption,
    textAlign: 'center',
  },
  section: {
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    ...shadows.md,
  },
  sectionTitle: {
    ...typography.h5,
    marginBottom: spacing.lg,
  },
  profileItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  profileItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  profileLabel: {
    fontSize: 14,
  },
  profileValue: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    flexWrap: 'wrap',
  },
  arrow: {
    fontSize: 24,
    color: '#999',
    fontWeight: '300',
  },
  actionsContainer: {
    padding: spacing.lg,
  },
  actionButton: {
    marginBottom: spacing.md,
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    marginBottom: 4,
  },
});
