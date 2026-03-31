# 🌱 TrashToTreasure

> **Turn Waste into Worth** - A sustainability-focused platform connecting donors and receivers to give second-hand items a new life while earning eco points.

[![React Native](https://img.shields.io/badge/React%20Native-0.81-blue.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-54-black.svg)](https://expo.dev/)
[![Django](https://img.shields.io/badge/Django-5.1-green.svg)](https://www.djangoproject.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 📱 About

TrashToTreasure is a mobile-first application that enables sustainable consumption through:
- **Donors** uploading pre-loved items with photos and details
- **Receivers** claiming items and paying a small platform fee
- **Eco Points** reward system for sustainable actions
- **Gamification** with badges, leaderboards, and donation causes
- **Beautiful UI** with light/dark themes and smooth animations

Built with React Native (Expo) frontend and Django REST backend.

## ✨ Features

### 🎁 For Donors
- Upload products with multiple images and condition ratings
- Track uploaded items in "My Items" dashboard
- Earn eco points when items are claimed
- View community impact through leaderboards
- Donate eco points to real-world causes

### 📦 For Receivers
- Browse available items with high-quality images
- Image gallery with zoom and swipe
- Claim items and earn eco points
- Track order history
- Interactive map to locate items (react-native-maps)

### 🏆 Gamification & Community
- **Eco Points System**: Earn points for sustainable actions
- **Badges & Achievements**: Bronze, Silver, Gold, Platinum, Diamond tiers
- **Leaderboards**: Top donors, receivers, and overall contributors
- **Donation Causes**: Convert eco points to real donations
- **Profile System**: Track impact, view statistics, customize themes

### 🎨 Modern UI/UX
- Light and dark theme support
- Smooth animations and transitions
- Responsive design for all screen sizes
- Optimized images and loading states
- Intuitive navigation with React Navigation

## 🚀 Tech Stack

### Frontend
- **React Native 0.81** with Expo SDK 54
- **React Navigation** - Native stack & bottom tabs
- **Axios** - HTTP client for API calls
- **AsyncStorage** - Local data persistence
- **Expo Location** - Geolocation services
- **Expo Image Picker** - Multi-image uploads
- **React Native Maps** - Interactive maps

### Backend
- **Django 5.1** - Web framework
- **Django REST Framework** - API endpoints
- **JWT Authentication** - Secure token-based auth
- **SQLite** - Lightweight database (production-ready for small/medium scale)
- **Pillow** - Image processing

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+
- Expo Go app on your phone (iOS/Android)

### 1. Clone Repository
```bash
git clone https://github.com/YOUR_USERNAME/TrashToTreasure.git
cd TrashToTreasure
```

### 2. Backend Setup
```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Start server
python manage.py runserver 0.0.0.0:8000
```

**Backend runs at**: `http://localhost:8000` (web) or `http://YOUR_IP:8000` (mobile)

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install --legacy-peer-deps

# Start Expo
npm start
```

**Frontend runs at**: 
- Web: `http://localhost:8081`
- Mobile: Scan QR code with Expo Go

### 4. Configure API URL (for Mobile Testing)
Edit `frontend/src/api/client.js`:
```javascript
const baseURL = Platform.select({
  web: 'http://127.0.0.1:8000/api',
  default: 'http://YOUR_LOCAL_IP:8000/api', // e.g., 192.168.1.5
});
```

## 📱 Running the App

### Web Browser
```bash
# Terminal 1: Backend
cd backend && source venv/bin/activate
python manage.py runserver

# Terminal 2: Frontend
cd frontend && npm start
# Press 'w' for web
```

### Mobile Device (Expo Go)
1. Install [Expo Go](https://expo.dev/client) on your phone
2. Start backend: `python manage.py runserver 0.0.0.0:8000`
3. Start frontend: `npm start`
4. Scan QR code with Expo Go (Android) or Camera app (iOS)

## 🗂️ Project Structure

```
TrashToTreasure/
├── backend/
│   ├── backend/              # Django settings
│   ├── core/                 # Main app
│   │   ├── models.py         # User, Product, EcoPoints, Badges
│   │   ├── serializers.py    # REST serializers
│   │   ├── views.py          # API endpoints
│   │   └── urls.py           # Route definitions
│   ├── db.sqlite3            # Database
│   ├── media/                # Uploaded images
│   └── manage.py
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js     # Axios config
│   │   ├── auth/
│   │   │   └── AuthContext.js # Auth state management
│   │   ├── theme/
│   │   │   └── ThemeContext.js # Theme state
│   │   ├── components/       # Reusable components
│   │   │   ├── AnimatedButton.js
│   │   │   ├── AnimatedCard.js
│   │   │   ├── Badge.js
│   │   │   ├── LoadingSkeleton.js
│   │   │   └── OptimizedImage.js
│   │   └── screens/          # App screens
│   │       ├── LoginScreen.js
│   │       ├── SignupScreen.js
│   │       ├── DonationScreen.js
│   │       ├── LeaderboardScreen.js
│   │       ├── BadgesScreen.js
│   │       ├── donor/        # Donor-specific
│   │       │   ├── DonorHome.js
│   │       │   ├── MyItemsScreen.js
│   │       │   └── ProfileScreen.js
│   │       └── receiver/     # Receiver-specific
│   │           ├── ReceiverHome.js
│   │           ├── OrdersScreen.js
│   │           └── ProfileScreen.js
│   ├── App.js                # Entry point
│   ├── package.json
│   └── babel.config.js
│
├── README.md                 # This file
└── IMPLEMENTATION_GUIDE.md   # Detailed feature guide
```

## 🎯 API Endpoints

### Authentication
- `POST /api/token/` - Login (get JWT token)
- `POST /api/users/` - Register new user
- `GET /api/users/me/` - Get current user profile

### Products
- `GET /api/products/` - List all products
- `POST /api/products/` - Create product (donors only)
- `GET /api/products/{id}/` - Product detail
- `POST /api/products/{id}/claim/` - Claim product (receivers only)

### Eco Points & Gamification
- `GET /api/eco-points/` - User's transaction history
- `GET /api/badges/` - All available badges
- `GET /api/badges/my_badges/` - User's earned badges
- `GET /api/leaderboard/top_users/` - Overall leaderboard
- `GET /api/leaderboard/top_donors/` - Top donors
- `GET /api/leaderboard/top_receivers/` - Top receivers

### Donations
- `GET /api/donation-causes/` - List causes
- `POST /api/donations/` - Donate eco points
- `GET /api/donations/my_impact/` - User's donation history

## 🔐 Environment Variables

Create `.env` files for production:

**Backend** (`backend/.env`):
```env
SECRET_KEY=your-secret-key
DEBUG=False
ALLOWED_HOSTS=your-domain.com
DATABASE_URL=postgresql://...  # For production
```

**Frontend** (`frontend/.env`):
```env
EXPO_PUBLIC_API_URL=https://api.yourapp.com
```

## 🚢 Deployment

### Backend (Django)
- **Heroku**: `git push heroku main`
- **Railway**: Connect GitHub repo
- **DigitalOcean**: Deploy with App Platform
- Don't forget to switch to PostgreSQL for production

### Frontend (React Native)
- **Web**: `expo build:web` → deploy to Netlify/Vercel
- **Mobile**: 
  - EAS Build: `eas build --platform all`
  - Submit to stores: `eas submit`

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create feature branch: `git checkout -b feature/AmazingFeature`
3. Commit changes: `git commit -m 'Add AmazingFeature'`
4. Push to branch: `git push origin feature/AmazingFeature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Expo](https://expo.dev/) - For amazing React Native tooling
- [Django REST Framework](https://www.django-rest-framework.org/) - For powerful API building
- [React Navigation](https://reactnavigation.org/) - For seamless navigation
- Community contributors and testers

## 📞 Support & Contact

- **Issues**: [GitHub Issues](https://github.com/YOUR_USERNAME/TrashToTreasure/issues)
- **Discussions**: [GitHub Discussions](https://github.com/YOUR_USERNAME/TrashToTreasure/discussions)
- **Email**: your.email@example.com

---

Made with 💚 for a sustainable future
