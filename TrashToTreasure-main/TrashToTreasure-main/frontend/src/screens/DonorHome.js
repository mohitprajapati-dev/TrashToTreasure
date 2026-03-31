import React, {useState, useContext} from 'react';
import {View, TextInput, TouchableOpacity, StyleSheet, Text, Image, ScrollView, StatusBar, Switch, Animated} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import LogoutButton from './LogoutButton';
import api from '../api/client';
import { AuthContext } from '../auth/AuthContext';
import { useTheme, spacing, borderRadius, typography, shadows } from '../theme/ThemeContext';
import AnimatedButton from '../components/AnimatedButton';
import AnimatedCard from '../components/AnimatedCard';
// Replaced FloatingLabelInput with plain TextInput fields to avoid animated Text issues on native

export default function DonorHome({route, navigation}){
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState('good');
  const [photo, setPhoto] = useState(null);
  const [uploading, setUploading] = useState(false);
  const { user } = useContext(AuthContext);
  const { theme, isDark, toggleTheme } = useTheme();
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const conditions = [
    { value: 'new', label: '✨ New', icon: '✨' },
    { value: 'like_new', label: '🌟 Like New', icon: '🌟' },
    { value: 'good', label: '👍 Good', icon: '👍' },
    { value: 'fair', label: '👌 Fair', icon: '👌' },
    { value: 'poor', label: '🔧 Poor', icon: '🔧' },
  ];

  const pickImage = async ()=>{
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, 
      quality: 0.5
    });
    if(!result.cancelled && result.assets && result.assets[0]) {
      setPhoto(result.assets[0].uri);
    }
  }

  const upload = async ()=>{
    if (!title || !description || !price) {
      alert('Please fill in all required fields');
      return;
    }
    
    try{
      setUploading(true);
      const form = new FormData();
      form.append('title', title);
      form.append('description', description);
      form.append('price', price);
      form.append('condition', condition);
      if(photo){
        const filename = photo.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image`;
        form.append('photo', {uri: photo, name: filename, type});
      }
      await api.post('/products/', form, {
        headers: {'Content-Type': 'multipart/form-data'}
      });
      
      // Success animation
      Animated.sequence([
        Animated.spring(scaleAnim, { toValue: 1.05, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
      ]).start();
      
      alert('🎉 Product uploaded successfully! You\'ll earn eco points when someone claims it!');
      
      // Reset form
      setTitle('');
      setDescription('');
      setPrice('');
      setCondition('good');
      setPhoto(null);
    }catch(err){
      console.error('Upload error:', err);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      {/* Header */}
      <View style={[styles.headerGradient, { backgroundColor: theme.primary }]}>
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
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <AnimatedCard gradient style={styles.formCard} animate delay={100}>
          <View style={styles.formHeader}>
            <Text style={[styles.formTitle, { color: theme.primary }]}>
              📦 Upload New Item
            </Text>
            <Text style={[styles.formSubtitle, { color: theme.textSecondary }]}>
              Share items you no longer need and earn eco points!
            </Text>
          </View>

          {/* Image Picker with Animation */}
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity 
              style={[styles.imagePicker, { 
                backgroundColor: theme.surfaceBackground,
                borderColor: theme.border,
              }]} 
              onPress={pickImage}
              activeOpacity={0.8}
            >
              {photo ? (
                <Image source={{uri: photo}} style={styles.imagePreview} />
              ) : (
                <View style={[styles.imagePlaceholder, { backgroundColor: theme.surfaceBackground }]}>
                  <View style={[styles.iconCircle, { backgroundColor: theme.cardBackground }]}>
                    <Text style={styles.imagePlaceholderIcon}>📷</Text>
                  </View>
                  <Text style={[styles.imagePlaceholderText, { color: theme.primary }]}>
                    Tap to add photo
                  </Text>
                  <Text style={[styles.imagePlaceholderSubtext, { color: theme.textTertiary }]}>
                    (Optional but recommended)
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>

          {/* Inputs */}
          <View style={{ marginBottom: spacing.md }}>
            <Text style={[{ marginBottom: spacing.xs }, typography.body, { color: theme.text }]}>Item Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Vintage Table Lamp"
              placeholderTextColor={theme.textTertiary}
              style={{
                borderWidth: 1,
                borderColor: theme.border,
                backgroundColor: theme.surfaceBackground,
                borderRadius: borderRadius.md,
                padding: spacing.md,
                color: theme.text,
              }}
            />
          </View>

          <View style={{ marginBottom: spacing.md }}>
            <Text style={[{ marginBottom: spacing.xs }, typography.body, { color: theme.text }]}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Describe the item's features and condition..."
              placeholderTextColor={theme.textTertiary}
              multiline
              style={{
                borderWidth: 1,
                borderColor: theme.border,
                backgroundColor: theme.surfaceBackground,
                borderRadius: borderRadius.md,
                padding: spacing.md,
                color: theme.text,
                minHeight: 100,
                textAlignVertical: 'top',
              }}
            />
          </View>

          <View style={{ marginBottom: spacing.md }}>
            <Text style={[{ marginBottom: spacing.xs }, typography.body, { color: theme.text }]}>Price (₹)</Text>
            <TextInput
              value={price}
              onChangeText={setPrice}
              placeholder="0.00"
              placeholderTextColor={theme.textTertiary}
              keyboardType="decimal-pad"
              style={{
                borderWidth: 1,
                borderColor: theme.border,
                backgroundColor: theme.surfaceBackground,
                borderRadius: borderRadius.md,
                padding: spacing.md,
                color: theme.text,
              }}
            />
          </View>

          {/* Animated Condition Selector */}
          <View style={styles.conditionSection}>
            <Text style={[styles.sectionLabel, { color: theme.text }]}>
              Condition
            </Text>
            <View style={styles.conditionContainer}>
              {conditions.map((c, index) => (
                <AnimatedCard
                  key={c.value}
                  onPress={() => setCondition(c.value)}
                  delay={index * 50}
                  style={[
                    styles.conditionButton,
                    {
                      backgroundColor: condition === c.value 
                        ? theme.primary 
                        : theme.surfaceBackground,
                      borderColor: condition === c.value 
                        ? theme.primaryDark 
                        : theme.border,
                    }
                  ]}
                >
                  <Text style={[
                    styles.conditionText,
                    { color: condition === c.value ? theme.textInverse : theme.text }
                  ]}>
                    {c.label}
                  </Text>
                </AnimatedCard>
              ))}
            </View>
          </View>

          {/* Animated Upload Button */}
          <AnimatedButton
            title={uploading ? "Uploading..." : "🚀 Upload Item"}
            onPress={upload}
            loading={uploading}
            disabled={uploading}
            size="lg"
            fullWidth
            style={styles.uploadButton}
          />
        </AnimatedCard>

        {/* Tips Card */}
        <AnimatedCard gradient style={styles.tipsCard} animate delay={200}>
          <Text style={[styles.tipsTitle, { color: theme.primary }]}>💡 Pro Tips</Text>
          <View style={styles.tipsList}>
            <Text style={[styles.tipItem, { color: theme.textSecondary }]}>
              • Add clear photos to get more interest
            </Text>
            <Text style={[styles.tipItem, { color: theme.textSecondary }]}>
              • Detailed descriptions help receivers decide
            </Text>
            <Text style={[styles.tipItem, { color: theme.textSecondary }]}>
              • Fair pricing increases claim chances
            </Text>
          </View>
        </AnimatedCard>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    paddingTop: 60,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    ...shadows.lg,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  formCard: {
    marginBottom: spacing.lg,
  },
  formHeader: {
    marginBottom: spacing.lg,
  },
  formTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  formSubtitle: {
    ...typography.body,
  },
  imagePicker: {
    width: '100%',
    height: 220,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadows.md,
  },
  imagePlaceholderIcon: {
    fontSize: 40,
  },
  imagePlaceholderText: {
    ...typography.h6,
    fontWeight: '600',
  },
  imagePlaceholderSubtext: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
  conditionSection: {
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    ...typography.h6,
    marginBottom: spacing.md,
  },
  conditionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  conditionButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    borderWidth: 2,
  },
  conditionText: {
    ...typography.bodySmall,
    fontWeight: '600',
  },
  uploadButton: {
    marginTop: spacing.md,
  },
  tipsCard: {
    marginBottom: spacing.lg,
  },
  tipsTitle: {
    ...typography.h5,
    marginBottom: spacing.md,
  },
  tipsList: {
  },
  tipItem: {
    ...typography.body,
    lineHeight: 24,
  },
});
