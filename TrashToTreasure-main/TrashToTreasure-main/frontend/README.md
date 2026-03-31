# 📱 TrashToTreasure - Frontend

> React Native (Expo) mobile application for sustainable item exchange

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Expo Go app on your mobile device
- Backend server running (see backend/README.md)

### Installation

```bash
# Install dependencies
npm install --legacy-peer-deps

# Start Expo dev server
npm start
```

### Running the App

#### Web Browser
```bash
npm start
# Press 'w' to open in browser
```
App will open at `http://localhost:8081`

#### Mobile Device (Recommended)
1. Install **Expo Go** from App Store/Play Store
2. Run `npm start`
3. Scan the QR code with:
   - **iOS**: Camera app
   - **Android**: Expo Go app

## ⚙️ Configuration

### API Connection

Edit `src/api/client.js` to set your backend URL:

```javascript
const baseURL = Platform.select({
  web: 'http://127.0.0.1:8000/api',
  default: 'http://YOUR_LOCAL_IP:8000/api', // For mobile testing
});
```

**Finding Your Local IP:**
- **macOS/Linux**: `ifconfig | grep inet`
- **Windows**: `ipconfig`

Example: `http://192.168.1.100:8000/api`

⚠️ **Important**: 
- Use `127.0.0.1` for web browser testing
- Use your LAN IP (e.g., `192.168.x.x`) for mobile device testing
- Ensure your phone and computer are on the same WiFi network

## 📦 Project Structure

```
frontend/
├── src/
│   ├── api/
│   │   └── client.js           # Axios HTTP client
│   │
│   ├── auth/
│   │   └── AuthContext.js      # Authentication state
│   │
│   ├── theme/
│   │   └── ThemeContext.js     # Theme & dark mode
│   │
│   ├── components/             # Reusable UI components
│   │   ├── AnimatedButton.js
│   │   ├── AnimatedCard.js
│   │   ├── Badge.js
│   │   ├── EmptyState.js
│   │   ├── LoadingSkeleton.js
│   │   ├── OptimizedImage.js
│   │   └── ReanimatedComponents.js
│   │
│   └── screens/
│       ├── LoginScreen.js
│       ├── SignupScreen.js
│       ├── DonationScreen.js      # Donate eco points
│       ├── LeaderboardScreen.js   # Community rankings
│       ├── BadgesScreen.js        # Achievements
│       │
│       ├── donor/                 # Donor-specific screens
│       │   ├── DonorTabs.js
│       │   ├── DonorHome.js       # Upload products
│       │   ├── MyItemsScreen.js   # Track uploads
│       │   └── ProfileScreen.js
│       │
│       └── receiver/              # Receiver-specific screens
│           ├── ReceiverTabs.js
│           ├── ReceiverHome.js    # Browse products
│           ├── OrdersScreen.js    # Claim history
│           ├── ProductDetail.js   # Item details
│           └── ProfileScreen.js
│
├── App.js                     # Entry point & navigation
├── package.json
├── babel.config.js
└── app.json                   # Expo configuration
```

## 🎨 Features

### Authentication
- JWT-based login/signup
- Role-based routing (Donor/Receiver)
- Persistent session with AsyncStorage

### UI/UX
- **Light/Dark Theme**: Toggle in Profile
- **Smooth Animations**: React Native Animated API
- **Responsive Design**: Works on all screen sizes
- **Image Optimization**: Lazy loading and caching
- **Loading States**: Skeletons and indicators

### Key Screens
- **Home**: Browse or upload items
- **Community**: Leaderboards, badges, donations
- **Orders/My Items**: Track transactions
- **Profile**: Edit info, view stats, toggle theme

### Components
- `AnimatedButton`: Pressable buttons with scale effect
- `AnimatedCard`: Slide-in cards with fade
- `Badge`: Status pills (success, error, info, etc.)
- `LoadingSkeleton`: Placeholder loading states
- `OptimizedImage`: Fast image loading with fallbacks

## 🛠️ Available Scripts

```bash
# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on web
npm run web

# Clear cache and restart
npm start -- --clear
```

## 📚 Dependencies

### Core
- `expo` ~54.0.20 - Expo SDK
- `react` 19.1.0 - React library
- `react-native` 0.81.5 - React Native framework

### Navigation
- `@react-navigation/native` ^6.1.6
- `@react-navigation/native-stack` ^6.9.12
- `@react-navigation/bottom-tabs` ^6.6.1
- `react-native-screens` ~4.16.0
- `react-native-safe-area-context` ~5.6.0
- `react-native-gesture-handler` ~2.28.0

### Utilities
- `axios` ^1.4.0 - HTTP client
- `@react-native-async-storage/async-storage` 2.2.0 - Local storage
- `expo-image-picker` ~17.0.8 - Camera & gallery
- `expo-location` ^19.0.7 - GPS & geocoding
- `react-native-maps` 1.20.1 - Interactive maps
- `react-native-image-viewing` ^0.2.2 - Image gallery viewer

## 🎨 Theme System

Located in `src/theme/ThemeContext.js`:

### Colors
```javascript
// Light theme
background: '#F8F9FA'
cardBackground: '#FFFFFF'
text: '#1A1A1A'
primary: '#10B981'
secondary: '#3B82F6'

// Dark theme
background: '#0F172A'
cardBackground: '#1E293B'
text: '#F1F5F9'
primary: '#34D399'
secondary: '#60A5FA'
```

### Usage
```javascript
import { useTheme } from '../theme/ThemeContext';

function MyComponent() {
  const { theme, isDark, toggleTheme } = useTheme();
  
  return (
    <View style={{ backgroundColor: theme.background }}>
      <Text style={{ color: theme.text }}>Hello</Text>
    </View>
  );
}
```

## 🐛 Troubleshooting

### "Network request failed" on mobile
- ✅ Update `src/api/client.js` with your LAN IP
- ✅ Ensure backend runs on `0.0.0.0:8000` (not `127.0.0.1`)
- ✅ Check firewall allows port 8000
- ✅ Verify same WiFi network

### Images not loading
- ✅ Check backend `MEDIA_ROOT` and `MEDIA_URL` settings
- ✅ Verify image URLs return 200 status
- ✅ Use `OptimizedImage` component for better error handling

### App crashes on startup
- ✅ Clear Metro cache: `npm start -- --clear`
- ✅ Delete `node_modules` and reinstall: `npm install --legacy-peer-deps`
- ✅ Check for JavaScript errors in console

### Expo Go version mismatch
- ✅ Update Expo Go app from store
- ✅ Or downgrade SDK: change version in `package.json`

## 🚀 Building for Production

### Expo Application Services (EAS)

#### Setup
```bash
npm install -g eas-cli
eas login
eas build:configure
```

#### Build APK/IPA
```bash
# Android
eas build --platform android

# iOS
eas build --platform ios

# Both
eas build --platform all
```

#### Submit to Stores
```bash
eas submit --platform android
eas submit --platform ios
```

### Build for Web
```bash
expo build:web
```
Output in `web-build/` - deploy to Netlify, Vercel, or any static host.

## 📱 App Configuration

Edit `app.json` to customize:

```json
{
  "expo": {
    "name": "TrashToTreasure",
    "slug": "trash-to-treasure",
    "version": "1.0.0",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "backgroundColor": "#10B981"
    },
    "android": {
      "package": "com.yourcompany.trashtotreasure",
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png"
      }
    },
    "ios": {
      "bundleIdentifier": "com.yourcompany.trashtotreasure"
    }
  }
}
```

## 🔗 Useful Links

- [Expo Documentation](https://docs.expo.dev/)
- [React Navigation](https://reactnavigation.org/)
- [React Native Maps](https://github.com/react-native-maps/react-native-maps)
- [Expo Image Picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/)

## 📝 Notes

- Uses React Native's built-in `Animated` API (no external animation libraries)
- Optimized for both web and native platforms
- Light bundle size with selective imports
- Theme persists across app restarts
- JWT tokens stored securely in AsyncStorage

---

Need help? Check the main [README](../README.md) or open an issue!