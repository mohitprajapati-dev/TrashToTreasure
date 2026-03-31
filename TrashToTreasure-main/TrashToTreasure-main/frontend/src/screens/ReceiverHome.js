import React, {useEffect, useState, useContext} from 'react';
import {View, Text, FlatList, Image, TouchableOpacity, StyleSheet, ScrollView, StatusBar, Switch, Animated} from 'react-native';
import LogoutButton from './LogoutButton';
import api from '../api/client';
import { AuthContext } from '../auth/AuthContext';
import { useTheme, spacing, borderRadius, typography, shadows } from '../theme/ThemeContext';
import AnimatedCard from '../components/AnimatedCard';
import AnimatedButton from '../components/AnimatedButton';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton, { ProductCardSkeleton } from '../components/LoadingSkeleton';

export default function ReceiverHome({route, navigation}){
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useContext(AuthContext);
  const { theme, isDark, toggleTheme } = useTheme();

  useEffect(()=>{
    fetchProducts();
  },[]);

  const fetchProducts = async ()=>{
    try{
      setLoading(true);
      const res = await api.get('/products/?available=True');
      setProducts(res.data);
    }catch(err){
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  };

  const claim = async (id)=>{
    try{
      await api.post(`/products/${id}/claim/`);
      alert('Item claimed successfully! You earned 10 eco points! 🎉');
      fetchProducts();
    }catch(err){
      console.error('Claim error:', err);
      alert('Claim failed. Please try again.');
    }
  }

  const getConditionBadge = (condition) => {
    const variants = {
      new: { label: '✨ New', variant: 'success' },
      like_new: { label: '🌟 Like New', variant: 'info' },
      good: { label: '👍 Good', variant: 'primary' },
      fair: { label: '👌 Fair', variant: 'warning' },
      poor: { label: '🔧 Poor', variant: 'error' },
    };
    return variants[condition] || variants.good;
  };

  const renderProduct = ({item, index}) => {
    const conditionBadge = getConditionBadge(item.condition);
    
    return (
      <AnimatedCard
        onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        gradient
        delay={index * 100}
        style={styles.productCard}
      >
        {/* Product Image */}
        <View style={styles.imageContainer}>
          {item.photo ? (
            <Image source={{uri: item.photo}} style={styles.productImage} />
          ) : (
            <View style={[styles.placeholderImage, { backgroundColor: theme.surfaceBackground }]}>
              <Text style={styles.placeholderText}>📦</Text>
            </View>
          )}
          {/* Condition Badge */}
          <View style={styles.badgeContainer}>
            <Badge label={conditionBadge.label} variant={conditionBadge.variant} />
          </View>
        </View>

        {/* Product Info */}
        <View style={styles.cardContent}>
          <Text style={[styles.productTitle, { color: theme.text }]} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={[styles.productDescription, { color: theme.textSecondary }]} numberOfLines={2}>
            {item.description}
          </Text>
          
          {/* Price Section */}
          <View style={styles.priceSection}>
            <View style={[styles.priceCard, { backgroundColor: theme.primaryLight }]}>
              <Text style={[styles.priceLabel, { color: theme.primary }]}>Total Price</Text>
              <Text style={[styles.priceValue, { color: theme.primary }]}>₹{item.total_price}</Text>
              <Text style={[styles.feeLabel, { color: theme.textSecondary }]}>
                (Fee: ₹{item.platform_fee})
              </Text>
            </View>
            <View style={[styles.rewardCard, { backgroundColor: theme.successLight }]}>
              <Text style={[styles.rewardLabel, { color: theme.success }]}>You Earn</Text>
              <Text style={[styles.rewardValue, { color: theme.success }]}>+10</Text>
              <Text style={[styles.rewardSubtext, { color: theme.success }]}>eco points</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <AnimatedButton
              title="View Details"
              onPress={(e) => {
                navigation.navigate('ProductDetail', { productId: item.id });
              }}
              variant="outline"
              size="sm"
              style={{ flex: 1 }}
            />
            <AnimatedButton
              title="🎁 Claim"
              onPress={(e) => claim(item.id)}
              variant="primary"
              size="sm"
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </AnimatedCard>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
  {/* Header */}
      <View style={[styles.headerGradient, { backgroundColor: theme.secondary }]}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>
              Welcome, {user?.username}! 👋
            </Text>
            <View style={styles.pointsBadge}>
              <Text style={styles.pointsText}>
                🌟 {user?.eco_points || 0} Eco Points
              </Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={toggleTheme}
              style={[styles.themeButton, { backgroundColor: 'rgba(255,255,255,0.2)', marginRight: 12 }]}
            >
              <Text style={styles.themeIcon}>{isDark ? '🌙' : '☀️'}</Text>
            </TouchableOpacity>
            <LogoutButton />
          </View>
        </View>
        
        {/* Stats Bar */}
        <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{products.length}</Text>
            <Text style={styles.statLabel}>Available Items</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>🔥</Text>
            <Text style={styles.statLabel}>Trending</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>🆕</Text>
            <Text style={styles.statLabel}>Fresh Uploads</Text>
          </View>
        </View>
      </View>

      {/* Products List */}
      {loading ? (
        <ScrollView contentContainerStyle={styles.listContainer}>
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </ScrollView>
      ) : (
        <FlatList 
          data={products}
          keyExtractor={p => String(p.id)}
          renderItem={renderProduct}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <EmptyState
              icon="🔍"
              title="No items available"
              description="Check back later for new treasures!"
              actionLabel="Refresh"
              onActionPress={fetchProducts}
            />
          }
          refreshing={refreshing}
          onRefresh={handleRefresh}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    paddingTop: 60,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    ...shadows.lg,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    ...typography.h3,
    color: '#FFFFFF',
    marginBottom: spacing.sm,
  },
  pointsBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  pointsText: {
    ...typography.bodySmall,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  themeButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  themeIcon: {
    fontSize: 22,
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...typography.h4,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  statLabel: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.9)',
    marginTop: spacing.xs,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  listContainer: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  productCard: {
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: 220,
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 80,
  },
  badgeContainer: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
  },
  cardContent: {
    padding: spacing.lg,
  },
  productTitle: {
    ...typography.h5,
    marginBottom: spacing.sm,
  },
  productDescription: {
    ...typography.body,
    marginBottom: spacing.lg,
  },
  priceSection: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  priceCard: {
    flex: 2,
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  priceLabel: {
    ...typography.caption,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  priceValue: {
    ...typography.h3,
    fontWeight: '700',
  },
  feeLabel: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
  rewardCard: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardLabel: {
    ...typography.caption,
    fontWeight: '600',
  },
  rewardValue: {
    ...typography.h2,
    fontWeight: '700',
  },
  rewardSubtext: {
    ...typography.caption,
  },
  actionButtons: {
    flexDirection: 'row',
  },
});
