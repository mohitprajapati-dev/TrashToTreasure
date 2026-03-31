import React from 'react';
import { Image as RNImage, Platform, StyleSheet } from 'react-native';

/**
 * Web-optimized Image component that ensures proper loading on React Native Web
 * Falls back to standard RN Image on native platforms
 */
export default function OptimizedImage({ source, style, resizeMode, ...props }) {
  if (Platform.OS === 'web' && source?.uri) {
    // Flatten style array to plain object for web
    const flatStyle = StyleSheet.flatten(style);
    
    // For web, use native img tag for better compatibility
    return (
      <img
        src={source.uri}
        style={{
          ...flatStyle,
          objectFit: resizeMode || 'cover',
        }}
        alt={props.alt || ''}
      />
    );
  }
  
  // Native platforms use standard RN Image
  return <RNImage source={source} style={style} resizeMode={resizeMode} {...props} />;
}
