# ⚙️ TrashToTreasure - Backend

> Django REST API backend for the TrashToTreasure sustainability platform

## 🚀 Quick Start

### Prerequisites
- Python 3.10 or higher
- pip (Python package manager)
- SQLite (included with Python)

### Installation

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
# macOS/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create superuser (optional, for admin access)
python manage.py createsuperuser

# Start development server
python manage.py runserver 0.0.0.0:8000
```

**Server runs at**: 
- Local: `http://127.0.0.1:8000`
- Network: `http://YOUR_IP:8000`

## 📁 Project Structure

```
backend/
├── backend/
│   ├── settings.py       # Django configuration
│   ├── urls.py           # Root URL routing
│   ├── wsgi.py           # WSGI application
│   └── asgi.py           # ASGI application
│
├── core/                 # Main application
│   ├── models.py         # Database models
│   ├── serializers.py    # REST serializers
│   ├── views.py          # API views
│   ├── urls.py           # App URL routing
│   └── migrations/       # Database migrations
│
├── media/                # Uploaded files (products, profiles)
├── staticfiles/          # Static files (CSS, JS)
├── db.sqlite3            # SQLite database
├── manage.py             # Django CLI
└── requirements.txt      # Python dependencies
```

## 🗄️ Database Models

### User
Extended Django User model with custom fields:
```python
- username, email, password
- role: 'donor' | 'receiver'
- eco_points: Integer (earned points)
- profile_picture: ImageField
- address: TextField
- latitude, longitude: Float (GPS coordinates)
- first_name, last_name
```

### Product
Items uploaded by donors:
```python
- owner: ForeignKey(User)
- title: CharField
- description: TextField
- condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor'
- price: Decimal (donor's price)
- platform_fee: Decimal (10% of price)
- total_price: Decimal (price + fee)
- photo: ImageField (main image)
- is_available: Boolean
- created_at, updated_at: DateTime
```

### ProductImage
Multiple images per product:
```python
- product: ForeignKey(Product)
- image: ImageField
- order: Integer (display order)
```

### EcoPointTransaction
Track all point movements:
```python
- user: ForeignKey(User)
- points: Integer (positive or negative)
- reason: CharField (description)
- product: ForeignKey(Product, nullable)
- created_at: DateTime
```

### Badge
Achievement system:
```python
- name: CharField
- description: TextField
- icon: CharField (emoji)
- tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond'
- points_required: Integer
- color: CharField (hex color)
```

### DonationCause
Real-world causes:
```python
- name: CharField
- organization: CharField
- description: TextField
- icon: CharField (emoji)
- conversion_rate: Integer (points per ₹1)
- total_donated: Decimal
```

### Donation
User donations to causes:
```python
- user: ForeignKey(User)
- cause: ForeignKey(DonationCause)
- eco_points_spent: Integer
- amount_donated: Decimal
- created_at: DateTime
```

## 🔌 API Endpoints

### Authentication
```
POST   /api/token/                    Login (get JWT access & refresh tokens)
POST   /api/token/refresh/            Refresh access token
POST   /api/users/                    Register new user
GET    /api/users/me/                 Get current user profile
PUT    /api/users/me/                 Update current user profile
PATCH  /api/users/me/update_profile/  Update profile picture
```

### Products
```
GET    /api/products/                 List all products (query: ?available=True)
POST   /api/products/                 Create new product (donors only)
GET    /api/products/{id}/            Get product detail
PUT    /api/products/{id}/            Update product (owner only)
DELETE /api/products/{id}/            Delete product (owner only)
POST   /api/products/{id}/claim/      Claim product (receivers only)
GET    /api/products/my_products/     List current user's products (donors)
```

### Eco Points
```
GET    /api/eco-points/               List user's transaction history
POST   /api/eco-points/               Create transaction (admin only)
```

### Badges
```
GET    /api/badges/                   List all available badges
GET    /api/badges/{id}/              Get badge detail
GET    /api/badges/my_badges/         Get current user's earned badges
```

### Leaderboards
```
GET    /api/leaderboard/top_users/    Top users (all roles)
GET    /api/leaderboard/top_donors/   Top donors by eco points
GET    /api/leaderboard/top_receivers/ Top receivers by eco points
```

### Donation Causes
```
GET    /api/donation-causes/          List all causes
GET    /api/donation-causes/{id}/     Get cause detail
POST   /api/donations/                Donate eco points to cause
GET    /api/donations/                List user's donations
GET    /api/donations/my_impact/      Get user's donation stats
```

## 🔐 Authentication

Uses JWT (JSON Web Tokens) via `djangorestframework-simplejwt`.

### Login Flow
1. **Login**: `POST /api/token/` with `{username, password}`
   - Returns: `{access: "...", refresh: "..."}`
2. **Use Token**: Include in headers: `Authorization: Bearer <access_token>`
3. **Refresh**: `POST /api/token/refresh/` with `{refresh: "..."}`

### Token Lifetimes
- **Access Token**: 24 hours
- **Refresh Token**: 7 days

## 🛠️ Management Commands

```bash
# Create database tables
python manage.py migrate

# Create new migration after model changes
python manage.py makemigrations

# Create admin user
python manage.py createsuperuser

# Run development server
python manage.py runserver

# Run on all network interfaces (for mobile testing)
python manage.py runserver 0.0.0.0:8000

# Collect static files (for production)
python manage.py collectstatic

# Open Django shell
python manage.py shell
```

## 🗃️ Database Operations

### View Database
```bash
# Open SQLite shell
sqlite3 db.sqlite3

# Common queries
.tables                              # List all tables
SELECT * FROM core_user;             # View users
SELECT * FROM core_product;          # View products
SELECT * FROM core_ecopointtransaction; # View transactions
.quit                                # Exit
```

### Reset Database
```bash
# Delete database
rm db.sqlite3

# Recreate
python manage.py migrate

# (Optional) Load sample data
python manage.py loaddata fixtures/initial_data.json
```

## 📦 Dependencies

Core packages in `requirements.txt`:

```
Django==5.1.3                    # Web framework
djangorestframework==3.15.1      # REST API toolkit
djangorestframework-simplejwt==5.3.1  # JWT authentication
django-cors-headers==4.3.1       # CORS support for frontend
Pillow==10.3.0                   # Image processing
```

## ⚙️ Configuration

### CORS Settings (`backend/settings.py`)
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:8081",      # Expo web
    "http://127.0.0.1:8081",
]

# For development, allow all origins:
CORS_ALLOW_ALL_ORIGINS = True
```

### Media Files
```python
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'
```

Images uploaded to:
- **Products**: `media/products/`
- **Profiles**: `media/profiles/`

### Database
```python
# Development: SQLite
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Production: PostgreSQL (recommended)
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'trashtotreasure',
        'USER': 'postgres',
        'PASSWORD': 'your_password',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
```

## 🔧 Environment Variables

For production, create `.env` file:

```env
# Security
SECRET_KEY=your-secret-key-here
DEBUG=False
ALLOWED_HOSTS=yourapp.com,www.yourapp.com

# Database
DATABASE_URL=postgresql://user:pass@host:5432/dbname

# AWS S3 (for media files)
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_STORAGE_BUCKET_NAME=your-bucket

# Email (for notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-password
```

Load with `python-decouple`:
```bash
pip install python-decouple
```

```python
from decouple import config

SECRET_KEY = config('SECRET_KEY')
DEBUG = config('DEBUG', default=False, cast=bool)
```

## 🚀 Deployment

### Heroku
```bash
# Install Heroku CLI
heroku login
heroku create your-app-name

# Add PostgreSQL
heroku addons:create heroku-postgresql:mini

# Set environment variables
heroku config:set SECRET_KEY="your-secret-key"
heroku config:set DEBUG=False

# Deploy
git push heroku main

# Run migrations
heroku run python manage.py migrate

# Create superuser
heroku run python manage.py createsuperuser
```

### Railway
1. Connect GitHub repository
2. Add PostgreSQL database
3. Set environment variables in dashboard
4. Deploy automatically on push

### DigitalOcean App Platform
1. Create new app from GitHub
2. Add managed PostgreSQL database
3. Configure environment variables
4. Deploy

## 🐛 Troubleshooting

### Port already in use
```bash
# Find process using port 8000
lsof -i :8000

# Kill the process
kill -9 <PID>
```

### Migration conflicts
```bash
# Reset migrations (⚠️ deletes data)
find . -path "*/migrations/*.py" -not -name "__init__.py" -delete
python manage.py makemigrations
python manage.py migrate
```

### Static files not loading
```bash
python manage.py collectstatic --no-input
```

### CORS errors
- Add frontend URL to `CORS_ALLOWED_ORIGINS`
- Or set `CORS_ALLOW_ALL_ORIGINS = True` for development

## 📊 Admin Panel

Access at `http://localhost:8000/admin/`

Features:
- Manage users, products, badges, causes
- View transactions and donations
- Monitor platform activity
- Create/edit content

## 🧪 Testing

```bash
# Run all tests
python manage.py test

# Run specific app tests
python manage.py test core

# Run with coverage
pip install coverage
coverage run --source='.' manage.py test
coverage report
```

## 📝 API Documentation

### Auto-generate OpenAPI schema:
```bash
pip install drf-spectacular

# Generate schema
python manage.py spectacular --file schema.yml

# Serve interactive docs
pip install drf-spectacular[sidecar]
# Visit: http://localhost:8000/api/schema/swagger-ui/
```

## 🔗 Useful Resources

- [Django Documentation](https://docs.djangoproject.com/)
- [Django REST Framework](https://www.django-rest-framework.org/)
- [Simple JWT](https://django-rest-framework-simplejwt.readthedocs.io/)
- [Django CORS Headers](https://github.com/adamchainz/django-cors-headers)

---

Need help? Check the main [README](../README.md) or open an issue!
