import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  StatusBar,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import api from '../../api/client';
import { AuthContext } from '../../auth/AuthContext';
import { useTheme } from '../../theme/ThemeContext';

export default function UploadScreen({ navigation }) {
  const [photos, setPhotos] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('');
  const [price, setPrice] = useState('');
  const [uploading, setUploading] = useState(false);

  const { user } = useContext(AuthContext);
  const { theme, isDark } = useTheme();

  const categories = [
    { value: 'electronics', label: '📱 Electronics' },
    { value: 'furniture', label: '🪑 Furniture' },
    { value: 'clothing', label: '👕 Clothing' },
    { value: 'books', label: '📚 Books' },
    { value: 'toys', label: '🧸 Toys' },
    { value: 'kitchen', label: '🍳 Kitchen' },
    { value: 'sports', label: '⚽ Sports' },
    { value: 'home_decor', label: '🖼️ Home Decor' },
    { value: 'garden', label: '🌱 Garden' },
    { value: 'other', label: '📦 Other' },
  ];

  const conditions = [
    { value: 'new', label: '✨ New' },
    { value: 'like_new', label: '🌟 Like New' },
    { value: 'good', label: '👍 Good' },
    { value: 'fair', label: '👌 Fair' },
    { value: 'poor', label: '🔧 Poor' },
  ];

  const requestPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library');
      return false;
    }
    return true;
  };

  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your camera');
      return false;
    }
    return true;
  };

  const pickFromGallery = async () => {
    if (photos.length >= 4) {
      Alert.alert('Maximum reached', 'You can upload up to 4 photos');
      return;
    }

    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsMultipleSelection: true,
    });

    if (!result.canceled && result.assets) {
      const newPhotos = result.assets.slice(0, 4 - photos.length);
      setPhotos([...photos, ...newPhotos]);
    }
  };

  const takePhoto = async () => {
    if (photos.length >= 4) {
      Alert.alert('Maximum reached', 'You can upload up to 4 photos');
      return;
    }

    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      setPhotos([...photos, result.assets[0]]);
    }
  };

  const removePhoto = (index) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    console.log('Validating form...', {
      photosCount: photos.length,
      hasTitle: !!title.trim(),
      hasDescription: !!description.trim(),
      hasCategory: !!category,
      hasCondition: !!condition,
      hasValidPrice: !!price && parseFloat(price) > 0
    });
    
    if (photos.length < 4) {
      const msg = 'Please upload at least 4 photos of the item';
      alert(msg);
      Alert.alert('Photos Required', msg);
      return false;
    }
    if (!title.trim()) {
      const msg = 'Please enter a title for your item';
      alert(msg);
      Alert.alert('Title Required', msg);
      return false;
    }
    if (!description.trim()) {
      const msg = 'Please provide a description of the item';
      alert(msg);
      Alert.alert('Description Required', msg);
      return false;
    }
    if (!category) {
      const msg = 'Please select a category';
      alert(msg);
      Alert.alert('Category Required', msg);
      return false;
    }
    if (!condition) {
      const msg = 'Please select the item condition';
      alert(msg);
      Alert.alert('Condition Required', msg);
      return false;
    }
    if (!price || parseFloat(price) <= 0) {
      const msg = 'Please enter a valid price';
      alert(msg);
      Alert.alert('Price Required', msg);
      return false;
    }
    return true;
  };

  const uploadProduct = async () => {
    console.log('Upload button clicked');
    console.log('Form data:', { photos: photos.length, title, description, category, condition, price });
    
    if (!validateForm()) {
      console.log('Validation failed');
      return;
    }

    console.log('Validation passed, starting upload...');
    setUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('title', `[${category}] ${title}`);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('condition', condition);

      // Upload ALL photos (not just the first one)
      for (let i = 0; i < photos.length; i++) {
        const uri = photos[i].uri;
        
        console.log(`Processing photo ${i + 1}/${photos.length} for upload:`, { uri, platform: Platform.OS });
        
        if (Platform.OS === 'web') {
          // On web, convert blob URL to File object
          try {
            const response = await fetch(uri);
            const blob = await response.blob();
            const filename = `photo_${i}_${Date.now()}.jpg`;
            const file = new File([blob], filename, { type: 'image/jpeg' });
            
            console.log(`Created file ${i} for web:`, { filename, size: file.size, type: file.type });
            formData.append(`photo_${i}`, file, filename);
          } catch (blobError) {
            console.error(`Error converting blob ${i} to file:`, blobError);
            throw new Error(`Failed to process photo ${i + 1} for upload`);
          }
        } else {
          // On mobile, use the standard React Native format
          const filename = uri.split('/').pop();
          const match = /\.(\w+)$/.exec(filename);
          const type = match ? `image/${match[1]}` : `image/jpeg`;
          
          console.log(`Adding photo ${i} for mobile:`, { uri, filename, type });
          
          formData.append(`photo_${i}`, {
            uri: uri,
            name: filename,
            type: type,
          });
        }
      }

      console.log('Sending request to API...');
      const response = await api.post('/products/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      console.log('Upload successful:', response.data);
      
      // Reset form immediately
      setPhotos([]);
      setTitle('');
      setDescription('');
      setCategory('');
      setCondition('');
      setPrice('');
      
      alert('Success! 🎉 Your item has been uploaded successfully!');
      Alert.alert(
        'Success! 🎉',
        'Your item has been uploaded successfully! You\'ll earn eco points when someone claims it.',
        [
          {
            text: 'OK',
            onPress: () => {
              if (navigation.navigate) {
                navigation.navigate('MyItems');
              }
            },
          },
        ]
      );
      
      // Navigate to MyItems after a short delay for web
      setTimeout(() => {
        if (navigation.navigate) {
          navigation.navigate('MyItems');
        }
      }, 100);
    } catch (err) {
      console.error('Upload error:', err);
      console.error('Error details:', err.response?.data);
      const errorMsg = err.response?.data 
        ? JSON.stringify(err.response.data) 
        : err.message || 'Upload failed';
      Alert.alert('Upload Failed', errorMsg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.formCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          <Text style={[styles.formTitle, { color: theme.primary }]}>📦 Upload New Item</Text>
          <Text style={[styles.formSubtitle, { color: theme.textSecondary }]}>
            Share items you no longer need
          </Text>

          {/* Photo Upload Section */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.text }]}>
              Photos * <Text style={[styles.required, { color: theme.textSecondary }]}>
                (Min 4 required - {photos.length}/4)
              </Text>
            </Text>

            <View style={styles.photoGrid}>
              {photos.map((photo, index) => (
                <View key={index} style={styles.photoContainer}>
                  <Image source={{ uri: photo.uri }} style={styles.photo} />
                  <TouchableOpacity
                    style={[styles.removeButton, { backgroundColor: theme.error }]}
                    onPress={() => removePhoto(index)}
                  >
                    <Text style={styles.removeButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}

              {photos.length < 4 && (
                <View style={styles.uploadButtons}>
                  <TouchableOpacity
                    style={[styles.uploadButton, { backgroundColor: theme.border }]}
                    onPress={takePhoto}
                  >
                    <Text style={styles.uploadIcon}>📷</Text>
                    <Text style={[styles.uploadText, { color: theme.text }]}>Camera</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.uploadButton, { backgroundColor: theme.border }]}
                    onPress={pickFromGallery}
                  >
                    <Text style={styles.uploadIcon}>🖼️</Text>
                    <Text style={[styles.uploadText, { color: theme.text }]}>Gallery</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>

          {/* Title Input */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.text }]}>Item Title *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
              placeholder="e.g., Vintage Table Lamp"
              placeholderTextColor={theme.textSecondary}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* Category Selection */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.text }]}>Category *</Text>
            <View style={styles.optionsGrid}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.value}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: category === cat.value ? theme.primary : theme.background,
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => setCategory(cat.value)}
                >
                  <Text style={[styles.optionText, { color: category === cat.value ? '#FFFFFF' : theme.text }]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Description Input */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.text }]}>Description *</Text>
            <TextInput
              style={[styles.textArea, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
              placeholder="Describe the item's features, condition, and any important details..."
              placeholderTextColor={theme.textSecondary}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Condition Selection */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.text }]}>Condition *</Text>
            <View style={styles.optionsGrid}>
              {conditions.map((cond) => (
                <TouchableOpacity
                  key={cond.value}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: condition === cond.value ? theme.primary : theme.background,
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => setCondition(cond.value)}
                >
                  <Text style={[styles.optionText, { color: condition === cond.value ? '#FFFFFF' : theme.text }]}>
                    {cond.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Price Input */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.text }]}>Your Price (₹) *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
              placeholder="0.00"
              placeholderTextColor={theme.textSecondary}
              keyboardType="decimal-pad"
              value={price}
              onChangeText={setPrice}
            />
            {price && parseFloat(price) > 0 && (
              <View style={[styles.priceInfo, { backgroundColor: theme.background, borderColor: theme.border }]}>
                <Text style={[styles.priceInfoText, { color: theme.textSecondary }]}>
                  💡 Buyer will see: ₹{(parseFloat(price) * 1.1).toFixed(2)}
                </Text>
                <Text style={[styles.priceInfoSubtext, { color: theme.textSecondary }]}>
                  (Includes 10% platform & shipping fee)
                </Text>
              </View>
            )}
          </View>

          {/* Upload Button */}
          <TouchableOpacity
            style={[styles.uploadProductButton, { backgroundColor: theme.primary }]}
            onPress={() => {
              console.log('=== BUTTON PRESSED ===');
              uploadProduct();
            }}
            disabled={uploading}
          >
            <Text style={styles.uploadProductButtonText}>
              {uploading ? '⏳ Uploading...' : '🚀 Upload Item'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 60,
  },
  formCard: {
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  formTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 16,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  required: {
    fontSize: 12,
    fontWeight: 'normal',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  photoContainer: {
    position: 'relative',
    width: 100,
    height: 100,
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: 12,
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  uploadButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  uploadButton: {
    width: 100,
    height: 100,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  uploadText: {
    fontSize: 12,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 1,
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  priceInfo: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  priceInfoText: {
    fontSize: 14,
    fontWeight: '600',
  },
  priceInfoSubtext: {
    fontSize: 12,
    marginTop: 2,
  },
  uploadProductButton: {
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  uploadProductButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
