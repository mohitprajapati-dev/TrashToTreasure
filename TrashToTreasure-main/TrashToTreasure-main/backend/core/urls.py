from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet, ProductViewSet, EcoPointTransactionViewSet,
    ClaimTransactionViewSet, MessageViewSet, NotificationViewSet,
    LeaderboardViewSet, BadgeViewSet, DonationCauseViewSet, UserDonationViewSet
)
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

router = DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'products', ProductViewSet)
router.register(r'eco-points', EcoPointTransactionViewSet)
router.register(r'claims', ClaimTransactionViewSet)
router.register(r'messages', MessageViewSet)
router.register(r'notifications', NotificationViewSet)
router.register(r'leaderboard', LeaderboardViewSet, basename='leaderboard')
router.register(r'badges', BadgeViewSet)
router.register(r'donation-causes', DonationCauseViewSet)
router.register(r'donations', UserDonationViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]