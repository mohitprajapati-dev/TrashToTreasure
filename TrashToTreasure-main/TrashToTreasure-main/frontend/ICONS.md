# 🎨 TrashToTreasure App Icons

## Generated Icons

All icons have been successfully generated with a recycling symbol theme in the app's primary green color (#10B981).

### Icon Set

1. **icon.png** (1024×1024)
   - Main app icon for iOS and Android
   - Recycling symbol in white on green circular background
   - Used for app stores and home screen

2. **adaptive-icon.png** (1024×1024)
   - Android adaptive icon (supports different shapes)
   - Full-bleed design with extra padding
   - Background color: #10B981 (primary green)

3. **favicon.png** (48×48)
   - Web browser favicon
   - Small version of the main icon
   - Shows in browser tabs

4. **splash.png** (1284×2778)
   - Launch/splash screen
   - Full-screen green background
   - Large recycling icon in center
   - "TrashToTreasure" text
   - "Turn Waste into Worth" tagline

## Design Details

### Color Scheme
- **Primary Green**: #10B981 (Emerald)
- **White**: #FFFFFF (Icon symbol)
- **Background**: Consistent with app theme

### Symbol
- Three curved arrows forming a recycling triangle
- Represents sustainability and circular economy
- Clean, modern design
- Instantly recognizable

## Viewing the Icons

The icons are located in:
```
frontend/assets/
├── icon.png           # Main app icon
├── adaptive-icon.png  # Android adaptive icon
├── favicon.png        # Web favicon
└── splash.png         # Splash screen
```

## Configuration

Icons are configured in `frontend/app.json`:

```json
{
  "expo": {
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "backgroundColor": "#10B981"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#10B981"
      }
    },
    "web": {
      "favicon": "./assets/favicon.png"
    }
  }
}
```

## Testing the Icons

### On Mobile (Expo Go)
1. Start the app: `npm start`
2. Scan QR code with Expo Go
3. You'll see the splash screen when app loads
4. Icon shows in Expo Go app list

### On Web
1. Run: `npm run web`
2. Check browser tab for favicon
3. Splash screen shows during initial load

### Building for Production
When you build the app with EAS Build, these icons will be used for the final APK/IPA:

```bash
# Build Android
eas build --platform android

# Build iOS
eas build --platform ios
```

## Regenerating Icons

If you want to customize the icons:

1. Edit `frontend/generate_icons.py`
2. Run from backend venv:
   ```bash
   cd backend && source venv/bin/activate
   cd ../frontend && python generate_icons.py
   ```

Or manually create/replace PNG files in `frontend/assets/`.

## Icon Requirements

### iOS
- **App Icon**: 1024×1024 PNG (no transparency)
- **Display sizes**: iOS automatically generates all required sizes

### Android
- **Adaptive Icon**: 1024×1024 PNG
- **Background**: Solid color (#10B981)
- **Safe area**: Center 640×640 pixels

### Web
- **Favicon**: 48×48 PNG
- **Can also use**: 16×16, 32×32 for different contexts

## Next Steps

✅ Icons generated
✅ Configuration added
✅ Committed to Git

Ready to push to GitHub! 🚀

The app now has a professional icon set that reflects the sustainability mission of TrashToTreasure.
