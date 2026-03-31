import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, StatusBar } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

export default function CategoriesScreen({ navigation }) {
  const { theme, isDark } = useTheme();

  const categories = [
    { id: '1', name: 'Electronics', icon: '📱', color: '#2196F3' },
    { id: '2', name: 'Furniture', icon: '🪑', color: '#FF9800' },
    { id: '3', name: 'Clothing', icon: '👕', color: '#9C27B0' },
    { id: '4', name: 'Books', icon: '📚', color: '#4CAF50' },
    { id: '5', name: 'Toys', icon: '🧸', color: '#E91E63' },
    { id: '6', name: 'Kitchen', icon: '🍳', color: '#FF5722' },
    { id: '7', name: 'Sports', icon: '⚽', color: '#00BCD4' },
    { id: '8', name: 'Home Decor', icon: '🖼️', color: '#795548' },
    { id: '9', name: 'Garden', icon: '🌱', color: '#8BC34A' },
    { id: '10', name: 'Other', icon: '📦', color: '#607D8B' },
  ];

  const renderCategory = ({ item }) => (
    <TouchableOpacity
      style={[styles.categoryCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
      onPress={() => navigation.navigate('ReceiverProductsList', { category: item.name })}
    >
      <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
        <Text style={styles.categoryIcon}>{item.icon}</Text>
      </View>
      <Text style={[styles.categoryName, { color: theme.text }]}>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Categories</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          Browse items by category
        </Text>
      </View>

      <FlatList
        data={categories}
        renderItem={renderCategory}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        columnWrapperStyle={styles.row}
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
  listContainer: {
    padding: 16,
  },
  row: {
    justifyContent: 'space-between',
  },
  categoryCard: {
    flex: 1,
    margin: 8,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryIcon: {
    fontSize: 32,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
