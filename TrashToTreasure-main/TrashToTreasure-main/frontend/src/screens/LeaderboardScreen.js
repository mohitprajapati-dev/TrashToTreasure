import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { useTheme, spacing, borderRadius, typography, shadows } from '../theme/ThemeContext';
import api from '../api/client';
import OptimizedImage from '../components/OptimizedImage';
import { SlideInView, PulseView } from '../components/ReanimatedComponents';
import ReanimatedButton from '../components/ReanimatedButton';
import AnimatedCard from '../components/AnimatedCard';
import LoadingSkeleton, { ListItemSkeleton } from '../components/LoadingSkeleton';

export default function LeaderboardScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('all'); // all, donors, receivers
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { theme, isDark } = useTheme();

  useEffect(() => {
    fetchLeaderboard();
  }, [activeTab]);

  const fetchLeaderboard = async () => {
    try {
      let endpoint = '/leaderboard/top_users/';
      if (activeTab === 'donors') endpoint = '/leaderboard/top_donors/';
      if (activeTab === 'receivers') endpoint = '/leaderboard/top_receivers/';

      const res = await api.get(endpoint);
      setUsers(res.data);
    } catch (err) {
      console.error('Fetch leaderboard error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchLeaderboard();
  };

  const getRankColor = (rank) => {
    if (rank === 1) return '#FFD700'; // Gold
    if (rank === 2) return '#C0C0C0'; // Silver
    if (rank === 3) return '#CD7F32'; // Bronze
    return theme.textSecondary;
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const renderUser = ({ item, index }) => {
    const isTopThree = item.rank <= 3;
    const isPodium = item.rank <= 3;

    const PodiumCard = isPodium ? PulseView : View;

    return (
      <AnimatedCard
        delay={index * 50}
        gradient={isPodium}
        style={[
          styles.userCard,
          !isPodium && { backgroundColor: theme.cardBackground },
          {
            borderColor: isTopThree ? getRankColor(item.rank) : theme.border,
            borderWidth: isTopThree ? 3 : 1,
          },
        ]}
      >
        {/* Rank Badge with special styling for top 3 */}
        <View style={[
          styles.rankContainer,
          isPodium && {
            backgroundColor: `${getRankColor(item.rank)}20`,
            borderRadius: borderRadius.full,
            width: 56,
            height: 56,
            justifyContent: 'center',
            alignItems: 'center',
          }
        ]}>
          <PulseView duration={isPodium ? 1500 : 0}>
            <Text style={[styles.rankText, { color: getRankColor(item.rank), fontSize: isPodium ? 32 : 24 }]}>
              {getRankIcon(item.rank)}
            </Text>
          </PulseView>
        </View>

        {/* Avatar with glow effect for top 3 */}
        <View style={isPodium && { ...shadows.xl }}>
          {item.profile_picture ? (
            <OptimizedImage
              source={{ uri: item.profile_picture }}
              style={[styles.avatar, isPodium && styles.podiumAvatar]}
            />
          ) : (
            <View style={[styles.avatar, isPodium && styles.podiumAvatar, { backgroundColor: isPodium ? theme.primary : theme.border }] }>
              <Text style={{ fontSize: isPodium ? 32 : 24 }}>👤</Text>
            </View>
          )}
        </View>

        {/* User Info */}
        <View style={styles.userInfo}>
          <View style={styles.nameRow}>
            <Text style={[
              styles.username, 
              { 
                color: theme.text,
                fontSize: isPodium ? 20 : 18,
                fontWeight: isPodium ? '700' : '600',
              }
            ]}>
              {item.username}
            </Text>
            {item.badges && (
              <PulseView duration={2000}>
                <Text style={[styles.badgeIcon, { fontSize: isPodium ? 20 : 16 }]}>
                  {item.badges.icon}
                </Text>
              </PulseView>
            )}
          </View>
          <Text style={[styles.role, { color: theme.textSecondary }]}>
            {item.role === 'donor' ? '🎁 Donor' : '📦 Receiver'}
          </Text>
          {item.badges && (
            <Text style={[styles.badgeName, { color: item.badges.color }]}>
              {item.badges.name}
            </Text>
          )}
        </View>

        {/* Points with gradient for top 3 */}
        <View style={styles.pointsContainer}>
          {isPodium ? (
            <View style={[styles.pointsBadge, { backgroundColor: getRankColor(item.rank) }] }>
              <Text style={[styles.points, { color: '#FFFFFF' }] }>
                {item.eco_points}
              </Text>
              <Text style={[styles.pointsLabel, { color: 'rgba(255,255,255,0.9)' }] }>
                points
              </Text>
            </View>
          ) : (
            <>
              <Text style={[styles.points, { color: theme.primary }] }>
                {item.eco_points}
              </Text>
              <Text style={[styles.pointsLabel, { color: theme.textSecondary }] }>
                points
              </Text>
            </>
          )}
        </View>
      </AnimatedCard>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.headerGradient, { backgroundColor: theme.secondary }]}>
        <SlideInView from="top">
          <Text style={styles.headerTitle}>🏆 Leaderboard</Text>
          <Text style={styles.headerSubtitle}>
            Top contributors in the community
          </Text>
        </SlideInView>
        
        {/* Quick Nav with Animation */}
        <SlideInView from="left" delay={100}>
          <View style={styles.quickNav}>
            <ReanimatedButton
              title="🏅 Badges"
              onPress={() => navigation.navigate('Badges')}
              variant="ghost"
              size="sm"
              style={styles.quickNavButton}
              textStyle={{ color: '#FFFFFF' }}
            />
            <ReanimatedButton
              title="🌍 Donate"
              onPress={() => navigation.navigate('Donations')}
              variant="ghost"
              size="sm"
              style={styles.quickNavButton}
              textStyle={{ color: '#FFFFFF' }}
            />
          </View>
        </SlideInView>
      </View>

      {/* Animated Tabs */}
      <SlideInView from="right" delay={200}>
        <View style={[styles.tabs, { backgroundColor: theme.cardBackground }] }>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'all' && {
                backgroundColor: theme.primary,
                borderRadius: borderRadius.md,
                ...shadows.sm,
              },
            ]}
            onPress={() => setActiveTab('all')}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color: activeTab === 'all' ? '#FFFFFF' : theme.textSecondary,
                  fontWeight: activeTab === 'all' ? '700' : '600',
                },
              ]}
            >
              🌟 All
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'donors' && {
                backgroundColor: theme.primary,
                borderRadius: borderRadius.md,
                ...shadows.sm,
              },
            ]}
            onPress={() => setActiveTab('donors')}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color: activeTab === 'donors' ? '#FFFFFF' : theme.textSecondary,
                  fontWeight: activeTab === 'donors' ? '700' : '600',
                },
              ]}
            >
              🎁 Donors
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'receivers' && {
                backgroundColor: theme.primary,
                borderRadius: borderRadius.md,
                ...shadows.sm,
              },
            ]}
            onPress={() => setActiveTab('receivers')}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color: activeTab === 'receivers' ? '#FFFFFF' : theme.textSecondary,
                  fontWeight: activeTab === 'receivers' ? '700' : '600',
                },
              ]}
            >
              📦 Receivers
            </Text>
          </TouchableOpacity>
        </View>
      </SlideInView>

      {/* Leaderboard List with Loading Skeleton */}
      {loading && !refreshing ? (
        <View style={styles.listContainer}>
          <ListItemSkeleton />
          <ListItemSkeleton />
          <ListItemSkeleton />
          <ListItemSkeleton />
          <ListItemSkeleton />
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderUser}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <SlideInView from="bottom" delay={300}>
              <View style={styles.emptyContainer}>
                <PulseView duration={2000}>
                  <Text style={styles.emptyIcon}>🏆</Text>
                </PulseView>
                <Text style={[styles.emptyText, { color: theme.text }]}>
                  No users yet
                </Text>
                <Text style={[styles.emptySubtext, { color: theme.textSecondary }]}>
                  Be the first to earn eco points!
                </Text>
              </View>
            </SlideInView>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    paddingTop: 60,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    ...shadows.lg,
  },
  headerTitle: {
    ...typography.h2,
    color: '#FFFFFF',
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    ...typography.body,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: spacing.md,
  },
  quickNav: {
    flexDirection: 'row',
  },
  quickNavButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: borderRadius.full,
  },
  tabs: {
    flexDirection: 'row',
    padding: spacing.sm,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    borderRadius: borderRadius.lg,
    ...shadows.md,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  tabText: {
    ...typography.bodySmall,
  },
  listContainer: {
    padding: spacing.lg,
    paddingTop: 0,
    paddingBottom: spacing.xxl,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  rankContainer: {
    alignItems: 'center',
    marginRight: spacing.md,
  },
  rankText: {
    fontWeight: '800',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  podiumAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  userInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  username: {
    ...typography.h6,
    marginRight: spacing.xs,
  },
  badgeIcon: {
    marginLeft: spacing.xs,
  },
  role: {
    ...typography.caption,
    marginBottom: spacing.xs / 2,
  },
  badgeName: {
    ...typography.caption,
    fontWeight: '700',
  },
  pointsContainer: {
    alignItems: 'flex-end',
  },
  pointsBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    ...shadows.md,
  },
  points: {
    ...typography.h4,
    fontWeight: '800',
  },
  pointsLabel: {
    ...typography.caption,
    marginTop: spacing.xs / 2,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
});
