import React, { useContext, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Platform, StatusBar, ActivityIndicator, Modal } from 'react-native';
import OptimizedImage from '../../components/OptimizedImage';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../theme/ThemeContext';
import { AuthContext } from '../../auth/AuthContext';
import api from '../../api/client';

export default function EditProfileScreen({ navigation }) {
  const { user, refreshMe } = useContext(AuthContext);
  const { theme, isDark } = useTheme();
  const [email, setEmail] = useState(user?.email || '');
  const [address, setAddress] = useState(user?.address || '');
  
  // Parse existing address into fields if available
  const parseAddress = (addr) => {
    if (!addr) return { house: '', society: '', locality: '', city: '', state: '', pincode: '' };
    const parts = addr.split(',').map(p => p.trim());
    return {
      house: parts[0] || '',
      society: parts[1] || '',
      locality: parts[2] || '',
      city: parts[3] || '',
      state: parts[4] || '',
      pincode: parts[5] || '',
    };
  };
  
  const parsed = parseAddress(user?.address);
  const [house, setHouse] = useState(parsed.house);
  const [society, setSociety] = useState(parsed.society);
  const [locality, setLocality] = useState(parsed.locality);
  const [city, setCity] = useState(parsed.city);
  const [stateName, setStateName] = useState(parsed.state);
  const [pincode, setPincode] = useState(parsed.pincode);
  const [latitude, setLatitude] = useState(user?.latitude ?? null);
  const [longitude, setLongitude] = useState(user?.longitude ?? null);
  const [locating, setLocating] = useState(false);
  const [imageUri, setImageUri] = useState(user?.profile_picture || null);
  const [submitting, setSubmitting] = useState(false);
  const [viewingImage, setViewingImage] = useState(false);

  const viewProfilePicture = () => {
    if (imageUri) {
      setViewingImage(true);
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission to access media library is required!');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });
      if (!result.canceled) {
        const asset = result.assets[0];
        setImageUri(asset.uri);
      }
    } catch (e) {
      console.warn('Image pick error', e);
    }
  };

  const submit = async () => {
    try {
      setSubmitting(true);
      const formData = new FormData();
      if (email) formData.append('email', email);
      // Combine detailed address fields into a single address string for backend
      const fullAddress = [house, society, locality, city, stateName, pincode]
        .filter(Boolean)
        .join(', ');
      const addressToSave = fullAddress || address;
      if (addressToSave) formData.append('address', addressToSave);
      if (latitude != null) formData.append('latitude', String(latitude));
      if (longitude != null) formData.append('longitude', String(longitude));
      if (imageUri) {
        if (Platform.OS === 'web') {
          const response = await fetch(imageUri);
          const blob = await response.blob();
          const filename = `avatar_${Date.now()}.jpg`;
          const file = new File([blob], filename, { type: blob.type || 'image/jpeg' });
          formData.append('profile_picture', file, filename);
        } else {
          const filename = imageUri.split('/').pop() || `avatar_${Date.now()}.jpg`;
          formData.append('profile_picture', { uri: imageUri, name: filename, type: 'image/jpeg' });
        }
      }
      const res = await api.patch('/users/update_me/', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      await refreshMe();
      alert('Profile updated successfully');
      navigation.goBack();
    } catch (err) {
      console.error('Profile update error', err);
      alert('Failed to update profile. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const useMyLocation = async () => {
    try {
      setLocating(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Location permission is required to use this feature.');
        setLocating(false);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLatitude(pos.coords.latitude);
      setLongitude(pos.coords.longitude);

      // Reverse geocode to fill address fields
      const places = await Location.reverseGeocodeAsync({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      if (places && places.length > 0) {
        const a = places[0];
        // Heuristics to map expo address fields
        setHouse(a.name || '');
        setLocality(a.street || a.district || '');
        setCity(a.city || a.subregion || '');
        setStateName(a.region || '');
        setPincode(a.postalCode || '');
        // Keep society optional; user can fill in
      }
    } catch (e) {
      console.warn('Location error', e);
      alert('Could not fetch your location. Please try again.');
    } finally {
      setLocating(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.text }]}>
          {user?.email && user?.address ? 'Edit Your Profile' : 'Complete Your Profile'}
        </Text>

        <TouchableOpacity style={styles.avatar} onPress={pickImage}>
          {imageUri ? (
            <OptimizedImage source={{ uri: imageUri }} style={styles.avatarImage} resizeMode="cover" />
          ) : (
            <Text style={styles.avatarPlaceholder}>📸 Tap to pick photo</Text>
          )}
        </TouchableOpacity>

        {imageUri && (
          <View style={styles.photoActions}>
            <TouchableOpacity
              style={[styles.photoActionButton, { borderColor: theme.primary }]}
              onPress={viewProfilePicture}
            >
              <Text style={[styles.photoActionText, { color: theme.primary }]}>👁️ View Picture</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.photoActionButton, { borderColor: theme.primary }]}
              onPress={pickImage}
            >
              <Text style={[styles.photoActionText, { color: theme.primary }]}>📷 Change Picture</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }]}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Address Fields */}
        <View style={styles.fieldRow}>
          <View style={[styles.fieldHalf, { marginRight: 8 }]}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>House/Flat</Text>
            <TextInput
              value={house}
              onChangeText={setHouse}
              placeholder="12A"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }]}
            />
          </View>
          <View style={styles.fieldHalf}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Society/Building</Text>
            <TextInput
              value={society}
              onChangeText={setSociety}
              placeholder="Green Heights"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }]}
            />
          </View>
        </View>
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Locality</Text>
          <TextInput
            value={locality}
            onChangeText={setLocality}
            placeholder="Area / Locality"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }]}
          />
        </View>
        <View style={styles.fieldRow}>
          <View style={[styles.fieldHalf, { marginRight: 8 }]}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>City</Text>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="City"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }]}
            />
          </View>
          <View style={styles.fieldHalf}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>State</Text>
            <TextInput
              value={stateName}
              onChangeText={setStateName}
              placeholder="State"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }]}
            />
          </View>
        </View>
        <View style={styles.fieldRow}>
          <View style={[styles.fieldHalf, { marginRight: 8 }]}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Pincode</Text>
            <TextInput
              value={pincode}
              onChangeText={setPincode}
              placeholder="000000"
              keyboardType="numeric"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }]}
            />
          </View>
          <View style={styles.coordsBox}>
            <Text style={[styles.coordsText, { color: theme.textSecondary }]}>Lat: {latitude ? latitude.toFixed(5) : '-'}</Text>
            <Text style={[styles.coordsText, { color: theme.textSecondary }]}>Lng: {longitude ? longitude.toFixed(5) : '-'}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.secondaryButton, { borderColor: theme.primary }]}
          onPress={useMyLocation}
          disabled={locating}
        >
          <Text style={[styles.secondaryButtonText, { color: theme.primary }]}>
            {locating ? 'Fetching location…' : '📍 Use my location'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitButton, { backgroundColor: theme.primary }]}
          onPress={submit}
          disabled={submitting}
        >
          <Text style={styles.submitText}>{submitting ? 'Saving...' : 'Save Profile'}</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Full-screen image viewer modal */}
      <Modal
        visible={viewingImage}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setViewingImage(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.modalCloseButton} onPress={() => setViewingImage(false)}>
            <Text style={styles.modalCloseText}>✕</Text>
          </TouchableOpacity>
          <ScrollView
            contentContainerStyle={styles.modalScrollContent}
            maximumZoomScale={Platform.OS === 'web' ? 4 : 1}
            minimumZoomScale={1}
          >
            <OptimizedImage
              source={{ uri: imageUri }}
              style={styles.modalImage}
              resizeMode="contain"
            />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  avatar: {
    height: 140,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarImage: { width: '100%', height: '100%', borderRadius: 12 },
  avatarPlaceholder: { fontSize: 16 },
  photoActions: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  photoActionButton: { flex: 1, padding: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1 },
  photoActionText: { fontSize: 14, fontWeight: '600' },
  field: { marginBottom: 16 },
  fieldRow: { flexDirection: 'row', marginBottom: 16 },
  fieldHalf: { flex: 1 },
  label: { fontSize: 14, marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 16 },
  coordsBox: { flex: 1, borderWidth: 1, borderRadius: 10, padding: 12, justifyContent: 'center', borderColor: '#ccc' },
  coordsText: { fontSize: 12 },
  secondaryButton: { padding: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, marginBottom: 12 },
  secondaryButtonText: { fontSize: 16, fontWeight: '600' },
  submitButton: { padding: 16, borderRadius: 12, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalContainer: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.95)', justifyContent: 'center', alignItems: 'center' },
  modalCloseButton: { position: 'absolute', top: 50, right: 20, zIndex: 10, backgroundColor: 'rgba(255,255,255,0.3)', width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  modalCloseText: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  modalScrollContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  modalImage: { width: 400, height: 600 },
});
