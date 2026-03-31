import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  Alert,
  Modal,
  ScrollView,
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
import LoadingSkeleton, { ProductCardSkeleton } from '../components/LoadingSkeleton';

export default function DonationScreen({ navigation }) {
  const [causes, setCauses] = useState([]);
  const [myImpact, setMyImpact] = useState(null);
  const [selectedCause, setSelectedCause] = useState(null);
  const [donationPoints, setDonationPoints] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { theme, isDark } = useTheme();
  const { user, refreshMe } = useContext(AuthContext);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [causesRes, impactRes] = await Promise.all([
        api.get('/donation-causes/'),
        api.get('/donations/my_impact/'),
      ]);
      setCauses(causesRes.data);
      setMyImpact(impactRes.data);
    } catch (err) {
      console.error('Fetch data error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const openDonationModal = (cause) => {
    setSelectedCause(cause);
    setDonationPoints('');
    setModalVisible(true);
  };

  const calculateDonationAmount = () => {
    if (!donationPoints || !selectedCause) return '0.00';
    const points = parseInt(donationPoints);
    if (isNaN(points) || points <= 0) return '0.00';
    const amount = points / selectedCause.conversion_rate;
    return amount.toFixed(2);
  };

  const submitDonation = async () => {
    const points = parseInt(donationPoints);

    if (isNaN(points) || points <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid number of eco points');
      return;
    }

    if (points > user.eco_points) {
      Alert.alert(
        'Insufficient Points',
        `You only have ${user.eco_points} eco points available.`
      );
      return;
    }

    const minPoints = selectedCause.conversion_rate;
    if (points < minPoints) {
      Alert.alert(
        'Minimum Donation',
        `Minimum donation is ${minPoints} points (₹1)`
      );
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/donations/', {
        cause_id: selectedCause.id,
        eco_points_spent: points,
      });

      Alert.alert(
        '🎉 Thank You!',
        `You've donated ₹${calculateDonationAmount()} to ${selectedCause.name}!`,
        [{ text: 'OK', onPress: () => setModalVisible(false) }]
      );

      // Refresh data
      await refreshMe();
      fetchData();
    } catch (err) {
      console.error('Donation error:', err);
      Alert.alert('Error', err.response?.data?.detail || 'Failed to process donation');
    } finally {
      setSubmitting(false);
    }
  };

  const renderCause = ({ item, index }) => {
    const totalRaised = parseFloat(item.total_donated);

    return (
      <AnimatedCard
        delay={index * 80}
        onPress={() => openDonationModal(item)}
        style={[
          styles.causeCard,
          { backgroundColor: theme.cardBackground }
        ]}
      >
        <View style={[styles.causeIconGradient, { backgroundColor: theme.primary + '20' }]}>
          <PulseView>
            <Text style={styles.icon}>{item.icon}</Text>
          </PulseView>
        </View>

        <View style={styles.causeInfo}>
          <Text style={[styles.causeName, { color: theme.text }]}>
            {item.name}
          </Text>
          <Text style={[styles.organization, { color: theme.textSecondary }]}>
            {item.organization}
          </Text>
          <Text style={[styles.description, { color: theme.textSecondary }]}>
            {item.description}
          </Text>

          <View style={styles.conversionInfo}>
            <View style={[styles.conversionBadge, { backgroundColor: theme.primary + '20' }]}>
              <Text style={[styles.conversion, { color: theme.primary }]}>
                {item.conversion_rate} points = ₹1
              </Text>
            </View>
            <View style={[styles.raisedBadge, { backgroundColor: theme.success + '20' }]}>
              <Text style={[styles.totalRaised, { color: theme.success }]}>
                ₹{totalRaised.toFixed(2)} raised
              </Text>
            </View>
          </View>

          <ReanimatedButton
            title="💚 Donate Now"
            onPress={() => openDonationModal(item)}
            variant="primary"
            size="md"
          />
        </View>
      </AnimatedCard>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <View style={[styles.headerGradient, { backgroundColor: theme.primary }]}>
          <SlideInView from="top" style={styles.headerContent}>
            <Text style={styles.headerTitle}>🌍 Donate</Text>
            <Text style={styles.headerSubtitle}>
              Convert eco points into real-world impact
            </Text>
          </SlideInView>
        </View>
        <View style={styles.loadingContainer}>
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.headerGradient, { backgroundColor: theme.secondary }]}>
        <SlideInView from="top" style={styles.headerContent}>
          <Text style={styles.headerTitle}>🌍 Donate</Text>
          <Text style={styles.headerSubtitle}>
            Convert eco points into real-world impact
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
              title="🏅 Badges"
              onPress={() => navigation.navigate('Badges')}
              variant="ghost"
              size="sm"
            />
          </SlideInView>
        </SlideInView>
      </View>

      {/* User Impact Card with Animation */}
      {myImpact && myImpact.total_donations > 0 && (
        <SlideInView from="top" delay={200}>
          <View
            style={[styles.impactCard, { backgroundColor: theme.cardBackground }]}
          >
            <Text style={[styles.impactTitle, { color: theme.text }]}>
              🎯 Your Impact
            </Text>
            <View style={styles.impactStats}>
              <View style={styles.impactStat}>
                <PulseView>
                  <Text style={[styles.impactValue, { color: theme.primary }]}>
                    {myImpact.total_donations}
                  </Text>
                </PulseView>
                <Text
                  style={[styles.impactLabel, { color: theme.textSecondary }]}
                >
                  Donations
                </Text>
              </View>
              <View style={styles.impactStat}>
                <Text style={[styles.impactValue, { color: theme.primary }]}>
                  {myImpact.total_points_donated}
                </Text>
                <Text
                  style={[styles.impactLabel, { color: theme.textSecondary }]}
                >
                  Points Given
                </Text>
              </View>
              <View style={styles.impactStat}>
                <Text style={[styles.impactValue, { color: theme.success }]}>
                  ₹{myImpact.total_amount_donated.toFixed(2)}
                </Text>
                <Text
                  style={[styles.impactLabel, { color: theme.textSecondary }]}
                >
                  Total Impact
                </Text>
              </View>
            </View>
          </View>
        </SlideInView>
      )}

      {/* Available Points with Animation */}
      <SlideInView from="left" delay={myImpact?.total_donations > 0 ? 300 : 200}>
        <View
          style={[styles.pointsBar, { backgroundColor: theme.cardBackground }]}
        >
          <Text style={[styles.pointsLabel, { color: theme.textSecondary }]}>
            Available to donate:
          </Text>
          <PulseView>
            <Text style={[styles.pointsValue, { color: theme.primary }]}>
              ⭐ {user?.eco_points || 0} points
            </Text>
          </PulseView>
        </View>
      </SlideInView>

      {/* Causes List */}
      <FlatList
        data={causes}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderCause}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🌍</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No causes available
            </Text>
          </View>
        }
      />

      {/* Donation Modal with Animations */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[styles.modalContent, { backgroundColor: theme.cardBackground }]}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Modal Header with Animation */}
              <SlideInView from="top" style={styles.modalHeader}>
                <PulseView>
                  <Text style={styles.modalIcon}>{selectedCause?.icon}</Text>
                </PulseView>
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  {selectedCause?.name}
                </Text>
                <Text style={[styles.modalOrg, { color: theme.textSecondary }]}>
                  {selectedCause?.organization}
                </Text>
              </SlideInView>

              {/* Conversion Info */}
              <SlideInView from="left" delay={100}>
                <View
                  style={[styles.conversionCard, { backgroundColor: theme.primary + '20' }]}
                >
                  <Text style={[styles.conversionLabel, { color: theme.text }]}>
                    Conversion Rate:
                  </Text>
                  <Text
                    style={[styles.conversionRate, { color: theme.primary }]}
                  >
                    {selectedCause?.conversion_rate} points = ₹1
                  </Text>
                </View>
              </SlideInView>

              {/* Input with Animation */}
              <SlideInView from="right" delay={200}>
                <Text style={[styles.inputLabel, { color: theme.text }]}>
                  Enter Eco Points
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.background,
                      borderColor: theme.border,
                      color: theme.text,
                    },
                  ]}
                  placeholder={`Minimum ${selectedCause?.conversion_rate} points`}
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="number-pad"
                  value={donationPoints}
                  onChangeText={setDonationPoints}
                />
              </SlideInView>

              {/* Preview with Animation */}
              {donationPoints && (
                <SlideInView from="bottom" delay={300}>
                  <View
                    style={[styles.previewCard, { backgroundColor: theme.success + '20' }]}
                  >
                    <Text
                      style={[
                        styles.previewLabel,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Your donation:
                    </Text>
                    <PulseView>
                      <Text
                        style={[styles.previewAmount, { color: theme.success }]}
                      >
                        ₹{calculateDonationAmount()}
                      </Text>
                    </PulseView>
                    <Text
                      style={[
                        styles.remainingPoints,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Remaining:{' '}
                      {user?.eco_points - parseInt(donationPoints || 0)} points
                    </Text>
                  </View>
                </SlideInView>
              )}

              {/* Buttons with Animation */}
              <SlideInView from="bottom" delay={400}>
                <ReanimatedButton
                  title={submitting ? '💚 Processing...' : '💚 Donate Now'}
                  onPress={submitDonation}
                  variant="primary"
                  disabled={submitting}
                  loading={submitting}
                />
                <View style={{ height: spacing.md }} />
                <ReanimatedButton
                  title="Cancel"
                  onPress={() => setModalVisible(false)}
                  variant="outline"
                />
              </SlideInView>
            </ScrollView>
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
  impactCard: {
    margin: spacing.md,
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.md,
  },
  impactTitle: {
    ...typography.h5,
    marginBottom: spacing.md,
  },
  impactStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  impactStat: {
    alignItems: 'center',
  },
  impactValue: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  impactLabel: {
    ...typography.caption,
  },
  pointsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderRadius: borderRadius.md,
    ...shadows.sm,
  },
  pointsLabel: {
    ...typography.bodySmall,
  },
  pointsValue: {
    ...typography.h4,
  },
  listContainer: {
    padding: spacing.md,
    paddingTop: spacing.sm,
  },
  causeCard: {
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    ...shadows.md,
  },
  causeIconGradient: {
    width: 70,
    height: 70,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  icon: {
    fontSize: 36,
  },
  causeInfo: {
    flex: 1
  },
  causeName: {
    ...typography.h5,
  },
  organization: {
    ...typography.caption,
  },
  description: {
    ...typography.bodySmall,
    lineHeight: 20,
  },
  conversionInfo: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  conversionBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  conversion: {
    ...typography.caption,
    fontWeight: '600',
  },
  raisedBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  totalRaised: {
    ...typography.caption,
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
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    maxHeight: '80%',
    ...shadows.xl,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalIcon: {
    fontSize: 56,
    marginBottom: spacing.md,
  },
  modalTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  modalOrg: {
    ...typography.bodySmall,
  },
  conversionCard: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  conversionLabel: {
    ...typography.bodySmall,
    marginBottom: spacing.xs,
  },
  conversionRate: {
    ...typography.h4,
  },
  inputLabel: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    ...typography.body,
  },
  previewCard: {
    alignItems: 'center',
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderRadius: borderRadius.md,
  },
  previewLabel: {
    ...typography.bodySmall,
    marginBottom: spacing.xs,
  },
  previewAmount: {
    fontSize: 40,
    fontWeight: 'bold',
    marginBottom: spacing.sm,
  },
  remainingPoints: {
    ...typography.caption,
  },
});
