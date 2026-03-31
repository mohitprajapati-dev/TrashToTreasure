import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, Image, StyleSheet, StatusBar, TouchableOpacity } from 'react-native';
import api from '../../api/client';
import { AuthContext } from '../../auth/AuthContext';
import { useTheme } from '../../theme/ThemeContext';
import OptimizedImage from '../../components/OptimizedImage';

export default function OrdersScreen({ navigation }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const { theme, isDark } = useTheme();

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await api.get('/eco-points/');
      setTransactions(res.data);
    } catch (err) {
      console.error('Fetch transactions error:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderTransaction = ({ item }) => {
    const isPositive = item.points > 0;
    const hasProduct = item.product_id && item.product_title;
    
    const CardWrapper = hasProduct ? TouchableOpacity : View;
    const cardProps = hasProduct ? {
      onPress: () => navigation.navigate('ProductDetail', { productId: item.product_id }),
      activeOpacity: 0.7
    } : {};
    
    return (
      <CardWrapper 
        style={[styles.card, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
        {...cardProps}
      >
        <View style={styles.cardHeader}>
          {/* Show product image if available */}
          {item.product_image ? (
            <OptimizedImage 
              source={{ uri: item.product_image }} 
              style={styles.productImage}
            />
          ) : (
            <View style={[styles.iconContainer, { backgroundColor: isPositive ? '#4CAF5020' : '#F4433620' }]}>
              <Text style={styles.icon}>{isPositive ? '🎁' : '📤'}</Text>
            </View>
          )}
          <View style={styles.cardContent}>
            <Text style={[styles.reason, { color: theme.text }]}>
              {item.product_title || item.reason}
            </Text>
            <Text style={[styles.date, { color: theme.textSecondary }]}>
              {new Date(item.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </Text>
            {hasProduct && (
              <Text style={[styles.tapHint, { color: theme.primary }]}>
                Tap to view details →
              </Text>
            )}
          </View>
          <View style={styles.pointsContainer}>
            <Text style={[styles.points, { color: isPositive ? theme.success : theme.error }]}>
              {isPositive ? '+' : ''}{item.points}
            </Text>
            <Text style={[styles.pointsLabel, { color: theme.textSecondary }]}>points</Text>
          </View>
        </View>
      </CardWrapper>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Order History</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          Your claimed items and eco points
        </Text>
      </View>

      {/* Summary Card */}
      <View style={[styles.summaryCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Total Points Earned</Text>
          <Text style={[styles.summaryValue, { color: theme.primary }]}>
            🌟 {user?.eco_points || 0}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Total Transactions</Text>
          <Text style={[styles.summaryValue, { color: theme.text }]}>
            {transactions.length}
          </Text>
        </View>
      </View>

      <FlatList
        data={transactions}
        keyExtractor={item => String(item.id)}
        renderItem={renderTransaction}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No order history yet
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.textSecondary }]}>
              Start claiming items to earn eco points!
            </Text>
          </View>
        }
        refreshing={loading}
        onRefresh={fetchTransactions}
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
    fontSize: 24,
    fontWeight: 'bold',
  },
  divider: {
    width: 1,
    marginHorizontal: 16,
  },
  listContainer: {
    padding: 16,
    paddingTop: 0,
  },
  card: {
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    marginRight: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 24,
  },
  cardContent: {
    flex: 1,
  },
  reason: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
  },
  tapHint: {
    fontSize: 11,
    marginTop: 4,
    fontWeight: '600',
  },
  pointsContainer: {
    alignItems: 'flex-end',
  },
  points: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  pointsLabel: {
    fontSize: 10,
    marginTop: 2,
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
