import React, { useState, useEffect, useContext } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, StatusBar, ActivityIndicator
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { AuthContext } from '../../auth/AuthContext';
import OptimizedImage from '../../components/OptimizedImage';
import api from '../../api/client';

export default function MyClaimsScreen({ navigation }) {
  const { theme, isDark } = useTheme();
  const { user } = useContext(AuthContext);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async () => {
    try {
      const response = await api.get('/claims/');
      setClaims(response.data);
    } catch (error) {
      console.error('Error fetching claims:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchClaims();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#FFA500';
      case 'ready_for_pickup': return '#2196F3';
      case 'in_transit': return '#9C27B0';
      case 'completed': return '#4CAF50';
      case 'cancelled': return '#F44336';
      default: return theme.textSecondary;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return '⏳ Pending';
      case 'ready_for_pickup': return '📦 Ready for Pickup';
      case 'in_transit': return '🚚 In Transit';
      case 'completed': return '✅ Completed';
      case 'cancelled': return '❌ Cancelled';
      default: return status;
    }
  };

  const renderClaim = ({ item }) => {
    const product = item.product;
    const donor = item.donor;
    const hasUnreadMessages = item.unread_message_count > 0;

    return (
      <TouchableOpacity
        style={[styles.claimCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
        onPress={() => navigation.navigate('ClaimDetail', { claimId: item.id })}
      >
        <View style={styles.claimHeader}>
          <OptimizedImage
            source={{ uri: product.photo }}
            style={styles.productImage}
            resizeMode="cover"
          />
          <View style={styles.claimInfo}>
            <Text style={[styles.productTitle, { color: theme.text }]} numberOfLines={2}>
              {product.title}
            </Text>
            <Text style={[styles.donorText, { color: theme.textSecondary }]}>
              From: {donor.username}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
              <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                {getStatusText(item.status)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.claimActions}>
          <TouchableOpacity
            style={[styles.actionButton, { borderColor: theme.primary }]}
            onPress={() => navigation.navigate('Chat', { claimId: item.id, otherUser: donor })}
          >
            <Text style={[styles.actionButtonText, { color: theme.primary }]}>
              💬 Chat {hasUnreadMessages && `(${item.unread_message_count})`}
            </Text>
          </TouchableOpacity>

          {item.status !== 'completed' && !item.receiver_confirmed && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.primary }]}
              onPress={() => confirmReceipt(item.id)}
            >
              <Text style={[styles.actionButtonText, { color: '#fff' }]}>
                ✓ Confirm Receipt
              </Text>
            </TouchableOpacity>
          )}

          {item.status === 'completed' && !item.donor_rating && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: '#FFD700' }]}
              onPress={() => navigation.navigate('Rating', { claimId: item.id, ratingType: 'donor' })}
            >
              <Text style={[styles.actionButtonText, { color: '#000' }]}>
                ⭐ Rate Donor
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={[styles.claimedDate, { color: theme.textSecondary }]}>
          Claimed on {new Date(item.claimed_at).toLocaleDateString()}
        </Text>
      </TouchableOpacity>
    );
  };

  const confirmReceipt = async (claimId) => {
    try {
      await api.post(`/claims/${claimId}/confirm/`);
      fetchClaims(); // Refresh list
    } catch (error) {
      console.error('Error confirming receipt:', error);
      alert('Failed to confirm receipt');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <ActivityIndicator size="large" color={theme.primary} style={styles.loader} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>My Claims</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          {claims.length} item{claims.length !== 1 ? 's' : ''} claimed
        </Text>
      </View>

      {claims.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            📦 No claims yet
          </Text>
          <Text style={[styles.emptySubtext, { color: theme.textSecondary }]}>
            Browse available items and claim something!
          </Text>
        </View>
      ) : (
        <FlatList
          data={claims}
          renderItem={renderClaim}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.primary}
            />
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
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
  },
  listContainer: {
    padding: 16,
  },
  claimCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  claimHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 12,
  },
  claimInfo: {
    flex: 1,
  },
  productTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  donorText: {
    fontSize: 14,
    marginBottom: 8,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  claimActions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  actionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  claimedDate: {
    fontSize: 12,
    textAlign: 'right',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    textAlign: 'center',
  },
});
