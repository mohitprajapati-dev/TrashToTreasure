import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  StatusBar,
  RefreshControl,
  Animated,
} from 'react-native';
import { useTheme, spacing, borderRadius, typography, shadows } from '../theme/ThemeContext';
import { AuthContext } from '../auth/AuthContext';
import api from '../api/client';
import { SlideInView, PulseView } from '../components/ReanimatedComponents';
import ReanimatedButton from '../components/ReanimatedButton';
import AnimatedCard from '../components/AnimatedCard';
import LoadingSkeleton, { ListItemSkeleton } from '../components/LoadingSkeleton';

export default function BadgesScreen({ navigation }) {
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { theme, isDark } = useTheme();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchBadgeProgress();
  }, []);

  const fetchBadgeProgress = async () => {
    try {
      const res = await api.get('/badges/progress/');
      setProgress(res.data);
    } catch (err) {
      console.error('Fetch badge progress error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchBadgeProgress();
  };

  const getTierColor = (tier) => {
    const colors = {
      bronze: '#CD7F32',
      silver: '#C0C0C0',
      gold: '#FFD700',
      platinum: '#E5E4E2',
      diamond: '#B9F2FF',
    };
    return colors[tier] || theme.primary;
  };

  const renderBadge = ({ item, index }) => {
    const { badge, is_earned, progress_percentage, points_remaining } = item;
    const tierColor = getTierColor(badge.tier);

    return (
      <AnimatedCard
        delay={index * 50}
        style={[
          styles.badgeCard,
          {
            backgroundColor: is_earned ? tierColor + '10' : theme.cardBackground,
            borderColor: is_earned ? tierColor : theme.border,
            borderWidth: is_earned ? 2 : 1,
          },
        ]}
      >
        {/* Badge Icon with Pulse for earned */}
        {is_earned ? (
          <PulseView style={styles.iconWrapper}>
            <View style={[styles.iconContainer, { backgroundColor: tierColor + '20' }]}>
              <Text style={styles.icon}>{badge.icon}</Text>
              <View style={[styles.earnedBadge, { backgroundColor: tierColor }]}>
                <Text style={styles.checkmark}>✓</Text>
              </View>
            </View>
          </PulseView>
        ) : (
          <View
            style={[
              styles.iconContainer,
              {
                backgroundColor: `${theme.textSecondary}20`,
                opacity: 0.6,
              },
            ]}
          >
            <Text style={[styles.icon, { opacity: 0.5 }]}>{badge.icon}</Text>
          </View>
        )}

        {/* Badge Info */}
        <View style={styles.badgeInfo}>
          <View style={styles.headerRow}>
            <Text
              style={[
                styles.badgeName,
                { color: theme.text },
                is_earned && { fontWeight: '700' },
              ]}
            >
              {badge.name}
            </Text>
            <View style={[styles.tierBadge, { borderColor: tierColor, backgroundColor: tierColor + '20' }]}>
              <Text style={[styles.tierText, { color: tierColor }] }>
                {badge.tier.toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={[styles.description, { color: theme.textSecondary }]}>
            {badge.description}
          </Text>

          {/* Animated Progress Bar */}
          {!is_earned && (
            <>
              <View
                style={[
                  styles.progressBar,
                  { backgroundColor: `${theme.textSecondary}30` },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${progress_percentage}%`,
                      backgroundColor: tierColor,
                    },
                  ]}
                />
              </View>
              <Text
                style={[styles.progressText, { color: theme.textSecondary }]}
              >
                {Math.round(progress_percentage)}% • {points_remaining} points
                to go
              </Text>
            </>
          )}

          {is_earned && (
            <View style={[styles.earnedContainer, { backgroundColor: tierColor + '10' }] }>
              <Text style={[styles.earnedText, { color: tierColor }] }>
                🎉 Earned! • {badge.points_required} points
              </Text>
            </View>
          )}
        </View>
      </AnimatedCard>
    );
  };

  const earnedCount = progress.filter((item) => item.is_earned).length;
  const totalCount = progress.length;

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <View style={[styles.headerGradient, { backgroundColor: theme.primary }]}>
          <SlideInView from="top" style={styles.headerContent}>
            <Text style={styles.headerTitle}>🏅 My Badges</Text>
            <Text style={styles.headerSubtitle}>
              Unlock achievements by earning eco points
            </Text>
          </SlideInView>
        </View>
        <View style={styles.loadingContainer}>
          <ListItemSkeleton />
          <ListItemSkeleton />
          <ListItemSkeleton />
          <ListItemSkeleton />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.headerGradient, { backgroundColor: theme.primary }]}>
        <SlideInView from="top" style={styles.headerContent}>
          <Text style={styles.headerTitle}>🏅 My Badges</Text>
          <Text style={styles.headerSubtitle}>
            Unlock achievements by earning eco points
          </Text>

          {/* Quick Nav */}
          <SlideInView from="left" delay={100} style={styles.quickNav}>
            <ReanimatedButton
              title="🏆 Leaderboard"
              onPress={() => navigation.navigate('Leaderboard')}
              variant="ghost"
              size="sm"
            />
            <ReanimatedButton
              title="🌍 Donate"
              onPress={() => navigation.navigate('Donations')}
              variant="ghost"
              size="sm"
            />
          </SlideInView>
        </SlideInView>
      </View>

      {/* Animated Stats Card */}
      <SlideInView from="top" delay={200}>
        <View style={[styles.statsCard, { backgroundColor: theme.cardBackground }]}>
          <View style={styles.statItem}>
            <PulseView>
              <Text style={[styles.statValue, { color: theme.primary }]}>
                {user?.eco_points || 0}
              </Text>
            </PulseView>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Eco Points
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {earnedCount}/{totalCount}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Badges Earned
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {totalCount > 0
                ? Math.round((earnedCount / totalCount) * 100)
                : 0}
              %
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Completion
            </Text>
          </View>
        </View>
      </SlideInView>

      {/* Badge List */}
      <FlatList
        data={progress}
        keyExtractor={(item) => String(item.badge.id)}
        renderItem={renderBadge}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <SlideInView from="bottom" delay={300}>
            <View style={styles.emptyContainer}>
              <PulseView>
                <Text style={styles.emptyIcon}>🏅</Text>
              </PulseView>
              <Text
                style={[styles.emptyText, { color: theme.textSecondary }]}
              >
                No badges yet
              </Text>
              <Text
                style={[styles.emptySubtext, { color: theme.textSecondary }]}
              >
                Start earning eco points to unlock badges!
              </Text>
            </View>
          </SlideInView>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    paddingTop: spacing.xxl + spacing.md,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    ...shadows.lg,
  },
  headerContent: {
  },
  headerTitle: {
    ...typography.h1,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  headerSubtitle: {
    ...typography.body,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  quickNav: {
    flexDirection: 'row',
    marginTop: spacing.md
  },
  loadingContainer: {
    padding: spacing.md
  },
  statsCard: {
    flexDirection: 'row',
    margin: spacing.md,
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    ...shadows.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  statLabel: {
    ...typography.caption,
  },
  divider: {
    width: 1,
    marginHorizontal: spacing.md,
  },
  listContainer: {
    padding: spacing.md,
    paddingTop: spacing.sm,
  },
  badgeCard: {
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    ...shadows.md,
  },
  iconWrapper: {
    marginRight: spacing.md,
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  icon: {
    fontSize: 36,
  },
  earnedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderRadius: borderRadius.md,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  badgeInfo: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  badgeName: {
    ...typography.h5,
    flex: 1,
  },
  tierBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
  },
  tierText: {
    ...typography.caption,
    fontWeight: 'bold',
  },
  description: {
    ...typography.bodySmall,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  progressBar: {
    height: 8,
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  progressFill: {
    height: '100%',
  },
  progressText: {
    ...typography.caption,
  },
  earnedContainer: {
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  earnedText: {
    ...typography.bodySmall,
    fontWeight: '600',
  },
  emptyContainer: {
    padding: spacing.xxl,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  emptyText: {
    ...typography.h5,
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    ...typography.body,
    textAlign: 'center',
  },
});
