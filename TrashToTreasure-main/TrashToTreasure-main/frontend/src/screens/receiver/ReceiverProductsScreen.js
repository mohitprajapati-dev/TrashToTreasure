import React, {useEffect, useState, useContext} from 'react';
import {View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput, StatusBar} from 'react-native';
import OptimizedImage from '../../components/OptimizedImage';
import api from '../../api/client';
import { AuthContext } from '../../auth/AuthContext';
import { useTheme } from '../../theme/ThemeContext';

export default function ReceiverProductsScreen({ route, navigation }) {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useContext(AuthContext);
  const { theme, isDark } = useTheme();
  const category = route?.params?.category;

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [searchQuery, products, category]);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products/?available=True');
      setProducts(res.data);
    } catch (err) {
      console.error('Fetch error:', err);
    }
  }

  const filterProducts = () => {
    let filtered = products;
    
    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(product =>
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category if coming from categories screen
    if (category) {
      filtered = filtered.filter(product =>
        product.title.toLowerCase().includes(category.toLowerCase()) ||
        product.description.toLowerCase().includes(category.toLowerCase())
      );
    }

    setFilteredProducts(filtered);
  };

  const claim = async (id) => {
    try {
      await api.post(`/products/${id}/claim/`);
      alert('Item claimed successfully! You earned 10 eco points! 🎉');
      fetchProducts();
    } catch (err) {
      console.error('Claim error:', err);
      alert('Claim failed. Please try again.');
    }
  }

  const renderProduct = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
      onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
      activeOpacity={0.7}
    >
      {item.photo ? (
        <OptimizedImage source={{ uri: item.photo }} style={styles.productImage} resizeMode="cover" />
      ) : (
        <View style={[styles.placeholderImage, { backgroundColor: theme.border }]}>
          <Text style={styles.placeholderText}>📦</Text>
        </View>
      )}
      <View style={styles.cardContent}>
        <Text style={[styles.productTitle, { color: theme.text }]}>{item.title}</Text>
        <Text style={[styles.productDescription, { color: theme.textSecondary }]} numberOfLines={2}>
          {item.description}
        </Text>
        
        {/* Condition Badge */}
        <View style={styles.conditionBadge}>
          <Text style={[styles.conditionText, { color: theme.textSecondary }]}>
            Condition: {item.condition.replace('_', ' ')}
          </Text>
        </View>

        <View style={styles.priceContainer}>
          <View>
            <Text style={[styles.priceLabel, { color: theme.textSecondary }]}>Total Price</Text>
            <Text style={[styles.priceValue, { color: theme.primary }]}>₹{item.total_price}</Text>
          </View>
          <View>
            <Text style={[styles.feeLabel, { color: theme.textSecondary }]}>
              (Platform fee: ₹{item.platform_fee})
            </Text>
          </View>
        </View>
        
        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.viewDetailsButton, { borderColor: theme.primary }]}
            onPress={(e) => {
              e.stopPropagation();
              navigation.navigate('ProductDetail', { productId: item.id });
            }}
          >
            <Text style={[styles.viewDetailsText, { color: theme.primary }]}>👁️ View Details</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.claimButton, { backgroundColor: theme.primary }]}
            onPress={(e) => {
              e.stopPropagation();
              claim(item.id);
            }}
          >
            <Text style={styles.claimButtonText}>🎁 Claim</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Header with Search */}
      <View style={[styles.header, { backgroundColor: theme.cardBackground, borderBottomColor: theme.border }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              {category ? category : 'Available Items'}
            </Text>
            <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
              🌟 Eco Points: {user?.eco_points || 0}
            </Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: theme.background, borderColor: theme.border }]}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search items..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Products List */}
      <FlatList
        data={filteredProducts}
        keyExtractor={p => String(p.id)}
        renderItem={renderProduct}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>
              {searchQuery ? '🔍' : '📭'}
            </Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              {searchQuery
                ? `No items found for "${searchQuery}"`
                : 'No items available at the moment'}
            </Text>
          </View>
        }
        refreshing={false}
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
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTop: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  clearIcon: {
    fontSize: 20,
    color: '#999',
    marginLeft: 8,
  },
  listContainer: {
    padding: 16,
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
  productImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 64,
  },
  cardContent: {
    padding: 16,
  },
  productTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  productDescription: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  conditionBadge: {
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  conditionText: {
    fontSize: 12,
    textTransform: 'capitalize',
  },
  priceContainer: {
    marginBottom: 16,
  },
  priceLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  feeLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  viewDetailsButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
  },
  viewDetailsText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  claimButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  claimButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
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
    fontSize: 16,
    textAlign: 'center',
  },
});
