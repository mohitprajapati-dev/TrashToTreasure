import React, { useState, useContext } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, StatusBar, ActivityIndicator
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AuthContext } from '../auth/AuthContext';
import api from '../api/client';

export default function RatingScreen({ route, navigation }) {
  const { claimId, ratingType } = route.params; // ratingType: 'donor' or 'receiver'
  const { theme, isDark } = useTheme();
  const { user } = useContext(AuthContext);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submitRating = async () => {
    if (rating === 0) {
      alert('Please select a rating');
      return;
    }

    setSubmitting(true);
    try {
      await api.post(`/claims/${claimId}/rate/`, {
        rating,
        review: review.trim(),
      });
      alert('Thank you for your feedback! ⭐');
      navigation.goBack();
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert(error.response?.data?.detail || 'Failed to submit rating');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = () => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => setRating(star)}
            style={styles.starButton}
          >
            <Text style={styles.starText}>
              {star <= rating ? '⭐' : '☆'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const getRatingLabel = () => {
    switch (rating) {
      case 1: return '😞 Poor';
      case 2: return '😕 Fair';
      case 3: return '😐 Good';
      case 4: return '😊 Very Good';
      case 5: return '😍 Excellent';
      default: return 'Tap to rate';
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>
            Rate Your Experience
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {ratingType === 'donor' 
              ? 'How was your experience with the donor?' 
              : 'How was your experience with the receiver?'}
          </Text>
        </View>

        {/* Star Rating */}
        <View style={[styles.ratingCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          {renderStars()}
          <Text style={[styles.ratingLabel, { color: theme.primary }]}>
            {getRatingLabel()}
          </Text>
        </View>

        {/* Review Input */}
        <View style={styles.reviewSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Share your thoughts (optional)
          </Text>
          <TextInput
            style={[
              styles.reviewInput,
              {
                backgroundColor: theme.cardBackground,
                color: theme.text,
                borderColor: theme.border,
              },
            ]}
            placeholder="Tell us about your experience..."
            placeholderTextColor={theme.textSecondary}
            value={review}
            onChangeText={setReview}
            multiline
            numberOfLines={6}
            maxLength={500}
            textAlignVertical="top"
          />
          <Text style={[styles.charCount, { color: theme.textSecondary }]}>
            {review.length}/500 characters
          </Text>
        </View>

        {/* Rating Guide */}
        <View style={[styles.guideCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          <Text style={[styles.guideTitle, { color: theme.text }]}>Rating Guide</Text>
          <View style={styles.guideItems}>
            <Text style={[styles.guideItem, { color: theme.textSecondary }]}>
              ⭐ - Poor experience
            </Text>
            <Text style={[styles.guideItem, { color: theme.textSecondary }]}>
              ⭐⭐ - Below expectations
            </Text>
            <Text style={[styles.guideItem, { color: theme.textSecondary }]}>
              ⭐⭐⭐ - Met expectations
            </Text>
            <Text style={[styles.guideItem, { color: theme.textSecondary }]}>
              ⭐⭐⭐⭐ - Exceeded expectations
            </Text>
            <Text style={[styles.guideItem, { color: theme.textSecondary }]}>
              ⭐⭐⭐⭐⭐ - Outstanding!
            </Text>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            {
              backgroundColor: rating > 0 ? theme.primary : theme.border,
            },
          ]}
          onPress={submitRating}
          disabled={rating === 0 || submitting}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>
              {rating > 0 ? 'Submit Rating ⭐' : 'Please select a rating'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Skip Button */}
        <TouchableOpacity
          style={styles.skipButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={[styles.skipButtonText, { color: theme.textSecondary }]}>
            Skip for now
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    marginBottom: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  ratingCard: {
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  starButton: {
    padding: 4,
  },
  starText: {
    fontSize: 40,
  },
  ratingLabel: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  reviewSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  reviewInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 8,
  },
  guideCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  guideTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  guideItems: {
  },
  guideItem: {
    fontSize: 14,
  },
  submitButton: {
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  skipButton: {
    padding: 12,
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 16,
  },
});
