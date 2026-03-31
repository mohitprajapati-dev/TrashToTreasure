import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, StatusBar, Alert, Platform } from 'react-native';
import api from '../../api/client';
import { AuthContext } from '../../auth/AuthContext';
import { useTheme } from '../../theme/ThemeContext';

export default function MyItemsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [claims, setClaims] = useState({});
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const { theme, isDark } = useTheme();

  console.log('=== MyItemsScreen MOUNTED ===');
  console.log('User:', user);

  useEffect(() => {
    console.log('=== MyItemsScreen useEffect - adding focus listener ===');
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('=== MyItemsScreen FOCUSED - calling fetchProducts ===');
      fetchProducts();
    });
    return unsubscribe;
  }, [navigation]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/products/');
      console.log('All products:', res.data);
      console.log('Current user:', user?.username);
      // Filter to show only current user's products
      const myProducts = res.data.filter(p => p.owner === user?.username);
      console.log('My products:', myProducts);
      console.log('First product is_available:', myProducts[0]?.is_available);
      setProducts(myProducts);

      // Fetch claims for all products
      const claimsRes = await api.get('/claims/');
      const claimsMap = {};
      claimsRes.data.forEach(claim => {
        claimsMap[claim.product.id] = claim;
      });
      setClaims(claimsMap);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id) => {
    // Web-compatible confirmation
    if (Platform.OS === 'web') {
      if (!confirm('Are you sure you want to delete this item?')) {
        return;
      }
      try {
        await api.delete(`/products/${id}/`);
        alert('Success! ✅ Item deleted successfully');
        fetchProducts();
      } catch (err) {
        console.error('Delete error:', err);
        alert('Error: Failed to delete item. Please try again.');
      }
    } else {
      // Native confirmation
      Alert.alert(
        'Delete Item',
        'Are you sure you want to delete this item?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                await api.delete(`/products/${id}/`);
                Alert.alert('Success', 'Item deleted successfully');
                fetchProducts();
              } catch (err) {
                console.error('Delete error:', err);
                Alert.alert('Error', 'Failed to delete item');
              }
            },
          },
        ]
      );
    }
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
      case 'ready_for_pickup': return '📦 Ready';
      case 'in_transit': return '🚚 In Transit';
      case 'completed': return '✅ Completed';
      case 'cancelled': return '❌ Cancelled';
      default: return status;
    }
  };

  const updateStatus = async (claimId, newStatus) => {
    try {
      await api.post(`/claims/${claimId}/update_status/`, { status: newStatus });
      fetchProducts(); // Refresh
      alert('Status updated!');
    } catch (err) {
      console.error('Status update error:', err);
      alert('Failed to update status');
    }
  };

  const confirmHandover = async (claimId) => {
    try {
      await api.post(`/claims/${claimId}/confirm/`);
      fetchProducts(); // Refresh
      alert('Handover confirmed!');
    } catch (err) {
      console.error('Confirm error:', err);
      alert('Failed to confirm');
    }
  };

  const renderProduct = ({ item }) => {
    console.log('Rendering product:', item.id, 'is_available:', item.is_available, 'type:', typeof item.is_available);
    const claim = claims[item.id];
    
    return (
    <View style={[styles.card, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
      <View style={styles.cardContent}>
        {item.photo ? (
          <Image source={{ uri: item.photo }} style={styles.productImage} />
        ) : (
          <View style={[styles.placeholderImage, { backgroundColor: theme.border }]}>
            <Text style={styles.placeholderText}>📦</Text>
          </View>
        )}

        <View style={styles.info}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={[styles.description, { color: theme.textSecondary }]} numberOfLines={2}>
            {item.description}
          </Text>

          <View style={styles.details}>
            <View style={styles.detailItem}>
              <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Your Price</Text>
              <Text style={[styles.detailValue, { color: theme.primary }]}>₹{item.price}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Buyer Sees</Text>
              <Text style={[styles.detailValue, { color: theme.text }]}>₹{item.total_price}</Text>
            </View>
          </View>

          <View style={styles.badges}>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: item.is_available ? theme.success + '20' : theme.error + '20',
                },
              ]}
            >
              <Text style={[styles.badgeText, { color: item.is_available ? theme.success : theme.error }]}>
                {item.is_available ? '✓ Available' : '✗ Claimed'}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: theme.border }]}>
              <Text style={[styles.badgeText, { color: theme.textSecondary }]}>
                {item.condition.replace('_', ' ')}
              </Text>
            </View>
          </View>

          {/* Show claim info if item is claimed */}
          {claim && (
            <View style={[styles.claimInfo, { backgroundColor: theme.background, borderColor: theme.border }]}>
              <Text style={[styles.claimLabel, { color: theme.textSecondary }]}>
                Claimed by: <Text style={{ color: theme.text, fontWeight: 'bold' }}>{claim.receiver_username}</Text>
              </Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(claim.status) + '20' }]}>
                <Text style={[styles.statusText, { color: getStatusColor(claim.status) }]}>
                  {getStatusText(claim.status)}
                </Text>
              </View>

              {/* Action buttons for claimed items */}
              <View style={styles.claimActions}>
                <TouchableOpacity
                  style={[styles.actionButton, { borderColor: theme.primary }]}
                  onPress={() => navigation.navigate('Chat', { claimId: claim.id, otherUser: claim.receiver })}
                >
                  <Text style={[styles.actionButtonText, { color: theme.primary }]}>
                    💬 Chat {claim.unread_message_count > 0 && `(${claim.unread_message_count})`}
                  </Text>
                </TouchableOpacity>

                {claim.status === 'pending' && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: theme.primary }]}
                    onPress={() => updateStatus(claim.id, 'ready_for_pickup')}
                  >
                    <Text style={[styles.actionButtonText, { color: '#fff' }]}>
                      ✓ Mark Ready
                    </Text>
                  </TouchableOpacity>
                )}

                {claim.status === 'ready_for_pickup' && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#9C27B0' }]}
                    onPress={() => updateStatus(claim.id, 'in_transit')}
                  >
                    <Text style={[styles.actionButtonText, { color: '#fff' }]}>
                      🚚 In Transit
                    </Text>
                  </TouchableOpacity>
                )}

                {!claim.donor_confirmed && claim.status !== 'completed' && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#4CAF50' }]}
                    onPress={() => confirmHandover(claim.id)}
                  >
                    <Text style={[styles.actionButtonText, { color: '#fff' }]}>
                      ✓ Confirm Handover
                    </Text>
                  </TouchableOpacity>
                )}

                {claim.status === 'completed' && !claim.receiver_rating && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#FFD700' }]}
                    onPress={() => navigation.navigate('Rating', { claimId: claim.id, ratingType: 'receiver' })}
                  >
                    <Text style={[styles.actionButtonText, { color: '#000' }]}>
                      ⭐ Rate Receiver
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* Show delete button only for available items */}
          {item.is_available && (
            <TouchableOpacity
              style={[styles.deleteButton, { backgroundColor: theme.error }]}
              onPress={() => deleteProduct(item.id)}
            >
              <Text style={styles.deleteButtonText}>🗑️ Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>My Items</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          {products.length} {products.length === 1 ? 'item' : 'items'} uploaded
        </Text>
      </View>

      {/* Summary Card */}
      <View style={[styles.summaryCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Available</Text>
          <Text style={[styles.summaryValue, { color: theme.success }]}>
            {products.filter(p => p.is_available).length}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Claimed</Text>
          <Text style={[styles.summaryValue, { color: theme.primary }]}>
            {products.filter(p => !p.is_available).length}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Eco Points</Text>
          <Text style={[styles.summaryValue, { color: theme.text }]}>
            🌟 {user?.eco_points || 0}
          </Text>
        </View>
      </View>

      <FlatList
        data={products}
        keyExtractor={item => String(item.id)}
        renderItem={renderProduct}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No items uploaded yet</Text>
            <TouchableOpacity
              style={[styles.uploadButton, { backgroundColor: theme.primary }]}
              onPress={() => navigation.navigate('Upload')}
            >
              <Text style={styles.uploadButtonText}>➕ Upload Your First Item</Text>
            </TouchableOpacity>
          </View>
        }
        refreshing={loading}
        onRefresh={fetchProducts}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  summaryCard: {
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  divider: {
    width: 1,
    marginHorizontal: 12,
  },
  listContainer: {
    padding: 16,
    paddingTop: 0,
  },
  card: {
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardContent: {
    flexDirection: 'row',
    padding: 12,
  },
  productImage: {
    width: 120,
    height: 120,
    borderRadius: 12,
  },
  placeholderImage: {
    width: 120,
    height: 120,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 48,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
    marginBottom: 8,
  },
  details: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 10,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  deleteButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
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
    marginBottom: 24,
  },
  uploadButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  uploadButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  claimInfo: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  claimLabel: {
    fontSize: 12,
    marginBottom: 8,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  claimActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    minWidth: '45%',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
