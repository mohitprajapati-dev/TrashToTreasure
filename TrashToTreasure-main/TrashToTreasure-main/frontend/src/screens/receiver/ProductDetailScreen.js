import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  ActivityIndicator,
  Modal,
  Platform,
  Animated,
  PanResponder,
} from 'react-native';
import OptimizedImage from '../../components/OptimizedImage';
import NativeImageViewer from '../../components/NativeImageViewer';
import api from '../../api/client';
import { useTheme } from '../../theme/ThemeContext';

const { width, height } = Dimensions.get('window');

export default function ProductDetailScreen({ route, navigation }) {
  const { productId } = route.params;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [claiming, setClaiming] = useState(false);
  const [zoomModalVisible, setZoomModalVisible] = useState(false);
  const [zoomImageUrl, setZoomImageUrl] = useState('');
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const { theme, isDark } = useTheme();

  // Zoom and pan state for mobile
  const scale = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const lastScale = useRef(1);
  const lastTranslateX = useRef(0);
  const lastTranslateY = useRef(0);
  const initialDistance = useRef(null);

  // Pan responder for pinch-to-zoom
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        lastScale.current = scale._value;
        lastTranslateX.current = translateX._value;
        lastTranslateY.current = translateY._value;
      },
      onPanResponderMove: (evt, gestureState) => {
        // Handle pinch zoom
        if (evt.nativeEvent.touches?.length === 2) {
          const touch1 = evt.nativeEvent.touches[0];
          const touch2 = evt.nativeEvent.touches[1];
          const distance = Math.sqrt(
            Math.pow(touch2.pageX - touch1.pageX, 2) +
            Math.pow(touch2.pageY - touch1.pageY, 2)
          );
          
          if (!initialDistance.current) {
            initialDistance.current = distance;
          } else {
            const newScale = (distance / initialDistance.current) * lastScale.current;
            const clampedScale = Math.min(Math.max(newScale, 1), 4);
            scale.setValue(clampedScale);
          }
        } else if (scale._value > 1) {
          // Handle pan when zoomed
          translateX.setValue(lastTranslateX.current + gestureState.dx);
          translateY.setValue(lastTranslateY.current + gestureState.dy);
        }
      },
      onPanResponderRelease: () => {
        initialDistance.current = null;
        
        // Reset if zoomed out too much
        if (scale._value < 1) {
          Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
          }).start();
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  useEffect(() => {
    // Diagnostics for 404 issues
    try {
      console.log('[ProductDetail] route.params:', route?.params);
      console.log('[ProductDetail] productId:', productId);
    } catch (e) {}

    if (!productId) {
      alert('Invalid product. Going back.');
      navigation.goBack();
      return;
    }

    fetchProduct();
  }, []);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const url = `/products/${productId}/`;
      console.log('[ProductDetail] GET', url);
      const res = await api.get(url);
      setProduct(res.data);
    } catch (err) {
      console.error('Fetch error:', err);
      try {
        console.log('[ProductDetail] error status:', err?.response?.status);
        console.log('[ProductDetail] error data:', err?.response?.data);
      } catch (e) {}
      alert('Failed to load product details');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const claim = async () => {
    try {
      setClaiming(true);
  await api.post(`/products/${productId}/claim/`);
      alert('Success! 🎉 Item claimed successfully! You earned 10 eco points!');
      navigation.goBack();
    } catch (err) {
      console.error('Claim error:', err);
      alert('Claim failed. Please try again.');
      setClaiming(false);
    }
  };

  const openZoomModal = (imageUrl, index = 0) => {
    // Reset zoom values
    scale.setValue(1);
    translateX.setValue(0);
    translateY.setValue(0);
    lastScale.current = 1;
    lastTranslateX.current = 0;
    lastTranslateY.current = 0;
    initialDistance.current = null;
    if (Platform.OS === 'web') {
      setZoomImageUrl(imageUrl);
      setZoomModalVisible(true);
    } else {
      setViewerIndex(index);
      setViewerVisible(true);
    }
  };

  const closeZoomModal = () => {
    setZoomModalVisible(false);
    // Reset zoom after modal closes
    setTimeout(() => {
      scale.setValue(1);
      translateX.setValue(0);
      translateY.setValue(0);
    }, 300);
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (!product) {
    return null;
  }

  // Get all images (from both photo and images array)
  let allImages = [];
  if (product.photo) {
    allImages.push(product.photo);
  }
  if (product.images && product.images.length > 0) {
    product.images.forEach(img => allImages.push(img.image));
  }

  // Web fallback: replace 0.0.0.0 host with localhost if present
  if (Platform.OS === 'web') {
    allImages = allImages.map(u => (typeof u === 'string' ? u.replace('http://0.0.0.0', 'http://localhost') : u));
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView>
        {/* Image Gallery */}
        <View style={styles.imageGallery}>
          {allImages.length > 0 ? (
            <>
              <TouchableOpacity 
                activeOpacity={0.9}
                onPress={() => openZoomModal(allImages[currentImageIndex], currentImageIndex)}
              >
                <OptimizedImage
                  source={{ uri: allImages[currentImageIndex] }}
                  style={styles.mainImage}
                  resizeMode="cover"
                />
                {/* Zoom Hint Overlay */}
                <View style={styles.zoomHint}>
                  <Text style={styles.zoomHintText}>🔍 Tap to zoom</Text>
                </View>
              </TouchableOpacity>
              
              {/* Image Counter */}
              <View style={[styles.imageCounter, { backgroundColor: theme.primary }]}>
                <Text style={styles.imageCounterText}>
                  {currentImageIndex + 1} / {allImages.length}
                </Text>
              </View>

              {/* Thumbnail Strip */}
              {allImages.length > 1 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.thumbnailContainer}
                  contentContainerStyle={styles.thumbnailContent}
                >
                  {allImages.map((img, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => setCurrentImageIndex(index)}
                      style={[
                        styles.thumbnail,
                        {
                          borderColor: index === currentImageIndex ? theme.primary : theme.border,
                          borderWidth: index === currentImageIndex ? 3 : 1,
                        },
                      ]}
                    >
                      <OptimizedImage source={{ uri: img }} style={styles.thumbnailImage} resizeMode="cover" />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </>
          ) : (
            <View style={[styles.placeholderImage, { backgroundColor: theme.border }]}>
              <Text style={styles.placeholderText}>📦</Text>
            </View>
          )}
        </View>

        {/* Product Details */}
        <View style={[styles.detailsContainer, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.title, { color: theme.text }]}>{product.title}</Text>

          {/* Condition Badge */}
          <View style={[styles.conditionBadge, { backgroundColor: theme.primary + '20' }]}>
            <Text style={[styles.conditionText, { color: theme.primary }]}>
              Condition: {product.condition.replace('_', ' ')}
            </Text>
          </View>

          {/* Price Section */}
          <View style={[styles.priceCard, { backgroundColor: theme.background, borderColor: theme.border }]}>
            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel, { color: theme.textSecondary }]}>Base Price</Text>
              <Text style={[styles.priceValue, { color: theme.text }]}>₹{product.price}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel, { color: theme.textSecondary }]}>Platform Fee (10%)</Text>
              <Text style={[styles.priceValue, { color: theme.textSecondary }]}>₹{product.platform_fee}</Text>
            </View>
            <View style={[styles.priceDivider, { backgroundColor: theme.border }]} />
            <View style={styles.priceRow}>
              <Text style={[styles.totalLabel, { color: theme.text }]}>Total Price</Text>
              <Text style={[styles.totalValue, { color: theme.primary }]}>₹{product.total_price}</Text>
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Description</Text>
            <Text style={[styles.description, { color: theme.textSecondary }]}>
              {product.description}
            </Text>
          </View>

          {/* Owner Info */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Seller</Text>
            <Text style={[styles.ownerText, { color: theme.textSecondary }]}>
              👤 {product.owner}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Claim Button */}
      {product.is_available && (
        <View style={[styles.bottomBar, { backgroundColor: theme.cardBackground, borderTopColor: theme.border }]}>
          <TouchableOpacity
            style={[styles.claimButton, { backgroundColor: theme.primary }]}
            onPress={claim}
            disabled={claiming}
          >
            <Text style={styles.claimButtonText}>
              {claiming ? '⏳ Claiming...' : '🎉 Claim Item'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Image viewers */}
      {Platform.OS === 'web' ? (
        <Modal
          visible={zoomModalVisible}
          transparent={true}
          onRequestClose={closeZoomModal}
          animationType="fade"
        >
          <View style={styles.zoomModalContainer}>
            <View style={styles.zoomModalOverlay}>
              <ScrollView
                contentContainerStyle={styles.zoomScrollContent}
                maximumZoomScale={4}
                minimumZoomScale={1}
                showsHorizontalScrollIndicator={false}
                showsVerticalScrollIndicator={false}
                centerContent
                style={styles.zoomScrollView}
              >
                <OptimizedImage
                  source={{ uri: zoomImageUrl }}
                  style={styles.zoomedImage}
                  resizeMode="contain"
                />
              </ScrollView>
              <TouchableOpacity style={styles.closeZoomButton} onPress={closeZoomModal}>
                <Text style={styles.closeZoomText}>✕</Text>
              </TouchableOpacity>
              <View style={styles.zoomInstructions}>
                <Text style={styles.zoomInstructionsText}>💡 Scroll to zoom • Click ✕ to close</Text>
              </View>
            </View>
          </View>
        </Modal>
      ) : (
        <NativeImageViewer
          images={allImages.map((u) => ({ uri: u }))}
          imageIndex={viewerIndex}
          visible={viewerVisible}
          onRequestClose={() => setViewerVisible(false)}
          presentationStyle="fullScreen"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageGallery: {
    width: '100%',
    height: 400,
    position: 'relative',
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  zoomHint: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  zoomHintText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 64,
  },
  imageCounter: {
    position: 'absolute',
    top: 20,
    right: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  imageCounterText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  thumbnailContainer: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
  },
  thumbnailContent: {
    paddingHorizontal: 10,
    gap: 8,
  },
  thumbnail: {
    width: 70,
    height: 70,
    borderRadius: 8,
    overflow: 'hidden',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  detailsContainer: {
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  conditionBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  conditionText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  priceCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 14,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  priceDivider: {
    height: 1,
    marginVertical: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  ownerText: {
    fontSize: 14,
  },
  bottomBar: {
    padding: 16,
    borderTopWidth: 1,
  },
  claimButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  claimButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  zoomModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
  },
  zoomModalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomScrollView: {
    flex: 1,
    width: '100%',
  },
  zoomScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: height,
  },
  zoomImageContainer: {
    width: width,
    height: height,
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomedImage: {
    width: width,
    height: height * 0.8,
  },
  closeZoomButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  closeZoomText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  zoomInstructions: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  zoomInstructionsText: {
    color: '#FFFFFF',
    fontSize: 12,
    textAlign: 'center',
  },
});
