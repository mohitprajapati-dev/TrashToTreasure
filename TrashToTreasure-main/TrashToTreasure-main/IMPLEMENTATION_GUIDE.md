# TrashToTreasure - Complete Implementation Guide

## ✅ What's Working Now

### Receiver Side
- ✅ Login & Authentication
- ✅ Browse products with images
- ✅ Product detail with image gallery (zoom on web, native viewer on mobile)
- ✅ Claim items and earn eco points
- ✅ View Orders history
- ✅ Complete/Edit Profile (email, address, profile picture, location)
- ✅ "Use my location" to autofill address
- ✅ View eco points balance

### Donor Side
- ✅ Login & Authentication  
- ✅ Upload products with multiple images
- ✅ View "My Items" dashboard
- ✅ Complete/Edit Profile (same as receiver)
- ✅ Notifications screen (skeleton)
- ✅ Earn points when items are claimed

---

## 📱 How to Add App Icon

### Step 1: Create Icon Image
1. Create a 1024x1024 PNG image (your app logo)
2. Save it as `icon.png` in the frontend folder: `/frontend/assets/icon.png`

### Step 2: Update app.json
Open `/frontend/app.json` and add/update:

\`\`\`json
{
  "expo": {
    "name": "TrashToTreasure",
    "slug": "TrashToTreasure",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      }
    }
  }
}
\`\`\`

### Step 3: Generate All Icon Sizes
Run this command to auto-generate all required icon sizes:

\`\`\`bash
cd /Users/deepmehta/Documents/Projects/TrashToTreasure/frontend
npx expo prebuild --clean
\`\`\`

### Recommended Icon Specs
- **Main icon**: 1024x1024 PNG, transparent or solid background
- **Adaptive icon** (Android): 1024x1024 PNG, keep important content in center 640x640
- **Splash screen**: 1284x2778 PNG (safe area 1080x1920)

---

## 🗺️ Map Integration (react-native-maps)

### Already Installed
\`\`\`bash
✅ react-native-maps
✅ expo-location
\`\`\`

### How to Use Maps

#### Option 1: Map Picker in EditProfile (Recommended)
Create a map view where users can drag a pin to select their exact location:

**File**: `/frontend/src/components/MapPicker.js`

\`\`\`javascript
import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

export default function MapPicker({ initialCoords, onLocationSelect, onClose }) {
  const [markerCoord, setMarkerCoord] = useState(
    initialCoords || { latitude: 28.6139, longitude: 77.2090 } // Default Delhi
  );

  const handleMapPress = (e) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setMarkerCoord({ latitude, longitude });
  };

  const handleConfirm = () => {
    onLocationSelect(markerCoord);
    onClose();
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          ...markerCoord,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        onPress={handleMapPress}
      >
        <Marker coordinate={markerCoord} draggable onDragEnd={handleMapPress} />
      </MapView>
      <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
        <Text style={styles.confirmText}>Confirm Location</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.closeButton} onPress={onClose}>
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  confirmButton: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { fontSize: 20 },
});
\`\`\`

#### Option 2: Show Product Locations
Display all available products on a map:

\`\`\`javascript
import MapView, { Marker } from 'react-native-maps';

<MapView
  style={{ height: 300 }}
  initialRegion={{
    latitude: 28.6139,
    longitude: 77.2090,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5,
  }}
>
  {products.map(product => (
    product.owner_latitude && product.owner_longitude && (
      <Marker
        key={product.id}
        coordinate={{
          latitude: product.owner_latitude,
          longitude: product.owner_longitude,
        }}
        title={product.title}
        description={`₹${product.price}`}
        onPress={() => navigation.navigate('ProductDetail', { productId: product.id })}
      />
    )
  ))}
</MapView>
\`\`\`

### Configure API Keys (for production)

**Google Maps (Android)**: Add to `app.json`
\`\`\`json
{
  "expo": {
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "YOUR_GOOGLE_MAPS_API_KEY"
        }
      }
    }
  }
}
\`\`\`

**Apple Maps (iOS)**: No key needed, works out of the box!

---

## 🔄 Post-Claim Workflow (What Happens After Receiver Claims)

### Current Flow
1. Receiver clicks "Claim Item"
2. Product marked as `is_available = false`
3. Both users earn eco points
4. Transaction recorded in database

### Recommended Next Steps

#### 1. Notification System
**When item is claimed:**
- ✅ Send push notification to **Donor**: "Your [Item Name] has been claimed by [Username]!"
- ✅ Show in Donor's Notifications tab
- Include: Receiver's name, contact option, delivery coordination

**Backend**: Create a `Notification` model:
\`\`\`python
class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    message = models.TextField()
    product = models.ForeignKey(Product, null=True, on_delete=models.SET_NULL)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
\`\`\`

#### 2. Delivery Coordination Screen
**Create DeliveryScreen.js** (accessible from Orders/Notifications):
- Show pickup address (donor's address)
- Show delivery address (receiver's address)
- Map with route between donor and receiver
- Chat or contact button
- "Delivery Status" tracker

**Status Options:**
1. **Pending Pickup** - Item claimed, waiting for coordination
2. **Pickup Scheduled** - Date/time set
3. **In Transit** - Donor handed over item
4. **Delivered** - Receiver confirms receipt
5. **Completed** - Transaction closed

#### 3. Delivery Confirmation
**Add buttons in Orders screen:**
- **Donor**: "Mark as Handed Over" button
- **Receiver**: "Confirm Receipt" button

**Backend endpoint**: `/products/{id}/confirm_delivery/`
\`\`\`python
@action(detail=True, methods=['POST'])
def confirm_delivery(self, request, pk=None):
    product = self.get_object()
    user = request.user
    
    if user.role == 'donor' and user == product.owner:
        product.delivery_status = 'handed_over'
    elif user.role == 'receiver':
        product.delivery_status = 'completed'
        # Final points bonus?
    
    product.save()
    return Response({'status': 'updated'})
\`\`\`

#### 4. Rating & Review System
After delivery completion:
- Receiver rates the donor (quality of item, punctuality)
- Donor rates the receiver (smooth transaction)
- Build user reputation scores

**Model:**
\`\`\`python
class Review(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    reviewer = models.ForeignKey(User, related_name='given_reviews', on_delete=models.CASCADE)
    reviewee = models.ForeignKey(User, related_name='received_reviews', on_delete=models.CASCADE)
    rating = models.IntegerField(choices=[(i, i) for i in range(1, 6)])
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
\`\`\`

#### 5. In-App Messaging (Optional)
Allow donor and receiver to chat:
- Create a simple chat screen
- Use Firebase Realtime Database or Socket.io
- Or just show phone numbers for direct contact

#### 6. Delivery Options Enhancement
Add pickup/delivery preferences:
- **Self Pickup**: Receiver comes to donor
- **Donor Delivery**: Donor drops off
- **Third-party Delivery**: Integration with delivery services
- **Meet in Public**: Safe middle location

---

## 🎯 Feature Roadmap (Priority Order)

### High Priority (Next 2-3 sprints)
1. ✅ **Donor profile completion** - DONE
2. **Push Notifications** - Notify donor when item claimed
3. **Delivery Status Tracker** - Pending → Scheduled → In Transit → Delivered
4. **Contact Exchange** - Phone/email visibility after claim
5. **Map View** - Show products on map, distance from user

### Medium Priority
6. **Rating & Reviews** - Post-delivery feedback
7. **Search & Filters** - By category, price range, location radius
8. **Favorites/Wishlist** - Save items for later
9. **Chat System** - In-app messaging
10. **Order History Details** - View past transactions with photos

### Low Priority (Nice to Have)
11. **Social Sharing** - Share products on social media
12. **Referral Program** - Earn points for inviting friends
13. **Leaderboards** - Top donors, top collectors
14. **Sustainability Impact** - Show CO2 saved, waste diverted
15. **Admin Dashboard** - Manage users, products, disputes

---

## 🚀 How to Run Both Servers

### Backend (Django)
\`\`\`bash
cd /Users/deepmehta/Documents/Projects/TrashToTreasure/backend
source venv/bin/activate
python manage.py runserver 0.0.0.0:8000
\`\`\`
**Accessible at:**
- Web: http://localhost:8000
- Mobile: http://192.168.29.121:8000

### Frontend (Expo)
\`\`\`bash
cd /Users/deepmehta/Documents/Projects/TrashToTreasure/frontend
npm start
\`\`\`
**Accessible at:**
- Web: http://localhost:8081
- Mobile: Scan QR code with Expo Go

### Stop Servers
\`\`\`bash
# Stop Django
pkill -f "manage.py runserver"

# Stop Expo (Ctrl+C in terminal)
\`\`\`

---

## 📋 Current Database Schema

### User Model
- username, email, password
- role (donor/receiver)
- eco_points (balance)
- profile_picture, address
- latitude, longitude

### Product Model
- owner (FK User)
- title, description, condition
- price, platform_fee, total_price
- photo (main), images[] (gallery)
- is_available (claimed or not)
- created_at, updated_at

### ProductImage Model
- product (FK)
- image, order

### EcoPointTransaction Model
- user (FK)
- points (+/-)
- reason (description)
- product (FK, nullable)
- created_at

---

## 💡 Tips & Best Practices

### For Icons
- Use transparent PNGs
- Keep branding simple and recognizable
- Test on both light and dark backgrounds
- Use https://icon.kitchen for quick generation

### For Maps
- Always request location permissions before showing map
- Cache map tiles for offline use
- Show distance to products ("2.5 km away")
- Add "Navigate" button (opens Google Maps/Apple Maps)

### For Notifications
- Use Expo Push Notifications (free, easy)
- Send when: item claimed, delivery scheduled, delivery confirmed
- Badge count for unread notifications
- Sound/vibration for important alerts

### For Production
- Add proper error handling and loading states
- Implement image compression before upload
- Add rate limiting on API endpoints
- Use environment variables for API keys
- Add analytics (Expo Analytics or Firebase)

---

## 📞 Next Actions (Summary)

1. **Add App Icon** - Create icon.png and update app.json
2. **Install react-native-maps** - ✅ Already done!
3. **Implement Notifications** - Backend model + frontend screen
4. **Add Delivery Status** - Track claim → handover → delivered
5. **Test on Mobile** - Scan QR, test profile, maps, notifications

---

## 🐛 Known Issues & Fixes

### Web Images Not Loading
✅ Fixed with OptimizedImage component

### Mobile Login Network Error
✅ Fixed by running Django on 0.0.0.0:8000

### Donor Can't Edit Profile
✅ Fixed by adding ProfileStack to DonorTabs

### Map Not Showing (if occurs)
- Check location permissions
- Verify API key (Android only)
- Test on device, not just simulator

---

**Questions? Need help with implementation? Let me know!** 🚀
