from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.utils import timezone
from django.db.models import Q
from datetime import datetime, timedelta
from decimal import Decimal
from .models import (
    Product, EcoPointTransaction, ProductImage, ClaimTransaction, Message, Notification,
    Badge, UserBadge, DonationCause, UserDonation
)
from .serializers import (
    UserSerializer, ProductSerializer, EcoPointTransactionSerializer,
    ClaimTransactionSerializer, MessageSerializer, NotificationSerializer,
    BadgeSerializer, UserBadgeSerializer, DonationCauseSerializer, UserDonationSerializer,
    LeaderboardUserSerializer
)
from rest_framework.parsers import MultiPartParser, FormParser
from django.db import transaction

User = get_user_model()

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['GET'])
    def me(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    def get_permissions(self):
        if self.action == 'create':  # Allow registration without authentication
            return [permissions.AllowAny()]
        return super().get_permissions()

    @action(detail=False, methods=['PATCH'], parser_classes=(MultiPartParser, FormParser))
    def update_me(self, request):
        """Update current user's profile (email, address, profile picture, etc.)."""
        user = request.user

        # Handle profile picture upload explicitly since serializer exposes URL-only field
        profile_file = request.FILES.get('profile_picture')
        if profile_file:
            user.profile_picture = profile_file
            user.save(update_fields=["profile_picture"])

        serializer = self.get_serializer(user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        queryset = Product.objects.all()
        if self.action == 'list':
            available_only = self.request.query_params.get('available', False)
            if available_only:
                queryset = queryset.filter(is_available=True)
        return queryset

    def perform_create(self, serializer):
        if self.request.user.role != User.Roles.DONOR:
            raise permissions.PermissionDenied("Only donors can create products")
        
        product = serializer.save(owner=self.request.user)
        
        # Handle multiple image uploads
        images = []
        for key in self.request.FILES:
            if key.startswith('photo'):
                images.append(self.request.FILES[key])
        
        # Create ProductImage instances for each uploaded image
        for index, image_file in enumerate(images):
            ProductImage.objects.create(
                product=product,
                image=image_file,
                order=index
            )

    @action(detail=True, methods=['POST'], permission_classes=[permissions.IsAuthenticated])
    def claim(self, request, pk=None):
        """
        Claim a product: only Receivers can claim. This marks the product unavailable,
        credits eco points to both donor and receiver, creates claim transaction, and sends notification.

        Simple points policy (changeable): receiver gets 10 pts, donor gets 5 pts.
        """
        product = self.get_object()

        # Only receivers may claim
        if request.user.role != User.Roles.RECEIVER:
            return Response({"detail": "Only receivers can claim products."}, status=status.HTTP_403_FORBIDDEN)

        if not product.is_available:
            return Response({"detail": "Product is not available."}, status=status.HTTP_400_BAD_REQUEST)

        donor = product.owner
        receiver = request.user

        RECEIVER_POINTS = 10
        DONOR_POINTS = 5

        with transaction.atomic():
            # Mark product unavailable
            product.is_available = False
            product.save()

            # Create ClaimTransaction
            claim_transaction = ClaimTransaction.objects.create(
                product=product,
                donor=donor,
                receiver=receiver,
                status=ClaimTransaction.STATUS_PENDING
            )

            # Create transactions and update balances
            EcoPointTransaction.objects.create(
                user=receiver, 
                points=RECEIVER_POINTS, 
                reason=f"Claimed {product.title}",
                product=product
            )
            receiver.eco_points = (receiver.eco_points or 0) + RECEIVER_POINTS
            receiver.save()

            EcoPointTransaction.objects.create(
                user=donor, 
                points=DONOR_POINTS, 
                reason=f"{product.title} claimed by {receiver.username}",
                product=product
            )
            donor.eco_points = (donor.eco_points or 0) + DONOR_POINTS
            donor.save()

            # Send notification to donor
            Notification.objects.create(
                user=donor,
                notification_type=Notification.TYPE_CLAIM,
                title="🎉 Item Claimed!",
                message=f"{receiver.username} has claimed your '{product.title}'",
                claim=claim_transaction
            )

        return Response({
            "detail": "Product claimed successfully",
            "claim_id": claim_transaction.id,
            "eco_points_earned": RECEIVER_POINTS
        }, status=status.HTTP_200_OK)

class EcoPointTransactionViewSet(viewsets.ModelViewSet):
    queryset = EcoPointTransaction.objects.all()
    serializer_class = EcoPointTransactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return EcoPointTransaction.objects.filter(user=self.request.user)


class ClaimTransactionViewSet(viewsets.ModelViewSet):
    queryset = ClaimTransaction.objects.all()
    serializer_class = ClaimTransactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """Return claims where user is either donor or receiver"""
        user = self.request.user
        return ClaimTransaction.objects.filter(
            Q(donor=user) | Q(receiver=user)
        ).select_related('product', 'donor', 'receiver')

    @action(detail=True, methods=['POST'])
    def update_status(self, request, pk=None):
        """Update claim status (donor only for certain statuses)"""
        claim = self.get_object()
        new_status = request.data.get('status')

        if new_status not in dict(ClaimTransaction.STATUS_CHOICES):
            return Response({"detail": "Invalid status"}, status=status.HTTP_400_BAD_REQUEST)

        # Only donor can mark as ready or in_transit
        if new_status in [ClaimTransaction.STATUS_READY, ClaimTransaction.STATUS_IN_TRANSIT]:
            if request.user != claim.donor:
                return Response({"detail": "Only donor can update to this status"}, status=status.HTTP_403_FORBIDDEN)

        claim.status = new_status
        
        # Update timestamp based on status
        if new_status == ClaimTransaction.STATUS_READY:
            claim.ready_at = timezone.now()
        elif new_status == ClaimTransaction.STATUS_IN_TRANSIT:
            claim.in_transit_at = timezone.now()
        elif new_status == ClaimTransaction.STATUS_COMPLETED:
            claim.completed_at = timezone.now()
        
        claim.save()

        # Send notification to the other party
        recipient = claim.receiver if request.user == claim.donor else claim.donor
        Notification.objects.create(
            user=recipient,
            notification_type=Notification.TYPE_STATUS,
            title="📦 Status Update",
            message=f"'{claim.product.title}' status updated to {claim.get_status_display()}",
            claim=claim
        )

        serializer = self.get_serializer(claim)
        return Response(serializer.data)

    @action(detail=True, methods=['POST'])
    def confirm(self, request, pk=None):
        """Confirm receipt (receiver) or handover (donor)"""
        claim = self.get_object()

        if request.user == claim.receiver:
            claim.receiver_confirmed = True
        elif request.user == claim.donor:
            claim.donor_confirmed = True
        else:
            return Response({"detail": "Not authorized"}, status=status.HTTP_403_FORBIDDEN)

        # If both confirmed, mark as completed
        if claim.receiver_confirmed and claim.donor_confirmed:
            claim.status = ClaimTransaction.STATUS_COMPLETED
            claim.completed_at = timezone.now()

            # Notify both parties
            for user in [claim.donor, claim.receiver]:
                Notification.objects.create(
                    user=user,
                    notification_type=Notification.TYPE_COMPLETE,
                    title="✅ Transaction Complete!",
                    message=f"'{claim.product.title}' transaction is complete. Please rate your experience!",
                    claim=claim
                )

        claim.save()
        serializer = self.get_serializer(claim)
        return Response(serializer.data)

    @action(detail=True, methods=['POST'])
    def rate(self, request, pk=None):
        """Rate the other party after transaction completes"""
        claim = self.get_object()

        if claim.status != ClaimTransaction.STATUS_COMPLETED:
            return Response({"detail": "Can only rate completed transactions"}, status=status.HTTP_400_BAD_REQUEST)

        rating = request.data.get('rating')
        review = request.data.get('review', '')

        if not rating or not (1 <= int(rating) <= 5):
            return Response({"detail": "Rating must be between 1 and 5"}, status=status.HTTP_400_BAD_REQUEST)

        if request.user == claim.receiver:
            claim.donor_rating = rating
            claim.donor_review = review
            recipient = claim.donor
        elif request.user == claim.donor:
            claim.receiver_rating = rating
            claim.receiver_review = review
            recipient = claim.receiver
        else:
            return Response({"detail": "Not authorized"}, status=status.HTTP_403_FORBIDDEN)

        claim.save()

        # Notify the rated party
        Notification.objects.create(
            user=recipient,
            notification_type=Notification.TYPE_RATING,
            title="⭐ New Rating!",
            message=f"You received a {rating}-star rating for '{claim.product.title}'",
            claim=claim
        )

        serializer = self.get_serializer(claim)
        return Response(serializer.data)


class MessageViewSet(viewsets.ModelViewSet):
    queryset = Message.objects.all()
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """Get messages for claims where user is involved"""
        user = self.request.user
        claim_id = self.request.query_params.get('claim_id')
        
        if claim_id:
            # Verify user is part of this claim
            try:
                claim = ClaimTransaction.objects.get(id=claim_id)
                if user not in [claim.donor, claim.receiver]:
                    return Message.objects.none()
                return Message.objects.filter(claim_id=claim_id)
            except ClaimTransaction.DoesNotExist:
                return Message.objects.none()
        
        # Return all messages from user's claims
        user_claims = ClaimTransaction.objects.filter(
            Q(donor=user) | Q(receiver=user)
        ).values_list('id', flat=True)
        
        return Message.objects.filter(claim_id__in=user_claims)

    def perform_create(self, serializer):
        """Create message and send notification"""
        message = serializer.save(sender=self.request.user)
        
        # Send notification to recipient
        claim = message.claim
        recipient = claim.receiver if self.request.user == claim.donor else claim.donor
        
        Notification.objects.create(
            user=recipient,
            notification_type=Notification.TYPE_MESSAGE,
            title="💬 New Message",
            message=f"{self.request.user.username}: {message.content[:50]}...",
            claim=claim
        )

    @action(detail=False, methods=['POST'])
    def mark_read(self, request):
        """Mark messages as read"""
        message_ids = request.data.get('message_ids', [])
        Message.objects.filter(
            id__in=message_ids
        ).exclude(sender=request.user).update(is_read=True)
        return Response({"detail": "Messages marked as read"})


class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    @action(detail=False, methods=['POST'])
    def mark_read(self, request):
        """Mark notifications as read"""
        notification_ids = request.data.get('notification_ids', [])
        Notification.objects.filter(
            id__in=notification_ids,
            user=request.user
        ).update(is_read=True)
        return Response({"detail": "Notifications marked as read"})

    @action(detail=False, methods=['POST'])
    def mark_all_read(self, request):
        """Mark all notifications as read"""
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({"detail": "All notifications marked as read"})

    @action(detail=False, methods=['GET'])
    def unread_count(self, request):
        """Get count of unread notifications"""
        count = Notification.objects.filter(user=request.user, is_read=False).count()
        return Response({"unread_count": count})


class LeaderboardViewSet(viewsets.ViewSet):
    """
    Leaderboard showing top users by eco points.
    """
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=['GET'])
    def top_users(self, request):
        """Get top users (donors and receivers combined)"""
        timeframe = request.query_params.get('timeframe', 'all_time')  # all_time, monthly, weekly
        limit = int(request.query_params.get('limit', 10))

        users = User.objects.filter(eco_points__gt=0).order_by('-eco_points')[:limit]
        
        # Add rank to each user
        for index, user in enumerate(users, start=1):
            user.rank = index
        
        serializer = LeaderboardUserSerializer(users, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['GET'])
    def top_donors(self, request):
        """Get top donors by eco points"""
        timeframe = request.query_params.get('timeframe', 'all_time')
        limit = int(request.query_params.get('limit', 10))

        users = User.objects.filter(role=User.Roles.DONOR, eco_points__gt=0).order_by('-eco_points')[:limit]
        
        for index, user in enumerate(users, start=1):
            user.rank = index
        
        serializer = LeaderboardUserSerializer(users, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['GET'])
    def top_receivers(self, request):
        """Get top receivers by eco points"""
        timeframe = request.query_params.get('timeframe', 'all_time')
        limit = int(request.query_params.get('limit', 10))

        users = User.objects.filter(role=User.Roles.RECEIVER, eco_points__gt=0).order_by('-eco_points')[:limit]
        
        for index, user in enumerate(users, start=1):
            user.rank = index
        
        serializer = LeaderboardUserSerializer(users, many=True, context={'request': request})
        return Response(serializer.data)


class BadgeViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for viewing badges and user badge progress.
    """
    queryset = Badge.objects.all()
    serializer_class = BadgeSerializer
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=['GET'], permission_classes=[permissions.IsAuthenticated])
    def my_badges(self, request):
        """Get current user's earned badges"""
        user_badges = UserBadge.objects.filter(user=request.user).select_related('badge')
        serializer = UserBadgeSerializer(user_badges, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['GET'], permission_classes=[permissions.IsAuthenticated])
    def progress(self, request):
        """Get user's progress towards all badges"""
        user = request.user
        all_badges = Badge.objects.all()
        earned_badge_ids = user.earned_badges.values_list('badge_id', flat=True)
        
        progress_data = []
        for badge in all_badges:
            is_earned = badge.id in earned_badge_ids
            progress_percentage = min(100, (user.eco_points / badge.points_required * 100)) if badge.points_required > 0 else 100
            
            progress_data.append({
                'badge': BadgeSerializer(badge).data,
                'is_earned': is_earned,
                'progress_percentage': round(progress_percentage, 2),
                'points_remaining': max(0, badge.points_required - user.eco_points)
            })
        
        return Response(progress_data)


class DonationCauseViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for viewing donation causes.
    """
    queryset = DonationCause.objects.filter(is_active=True)
    serializer_class = DonationCauseSerializer
    permission_classes = [permissions.AllowAny]


class UserDonationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for making donations and viewing donation history.
    """
    queryset = UserDonation.objects.all()
    serializer_class = UserDonationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """Users can only see their own donations"""
        return UserDonation.objects.filter(user=self.request.user)

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        """
        Create a donation: deduct eco points, record transaction, update cause total.
        """
        cause_id = request.data.get('cause_id')
        eco_points = request.data.get('eco_points_spent')
        
        if not cause_id or not eco_points:
            return Response(
                {"detail": "cause_id and eco_points_spent are required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            eco_points = int(eco_points)
        except ValueError:
            return Response(
                {"detail": "eco_points_spent must be an integer"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if eco_points <= 0:
            return Response(
                {"detail": "eco_points_spent must be positive"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user = request.user
        
        # Check if user has enough points
        if user.eco_points < eco_points:
            return Response(
                {"detail": f"Insufficient eco points. You have {user.eco_points} points."},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            cause = DonationCause.objects.get(id=cause_id, is_active=True)
        except DonationCause.DoesNotExist:
            return Response(
                {"detail": "Donation cause not found or inactive"},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Calculate donation amount based on conversion rate
        donation_amount = Decimal(eco_points) / Decimal(cause.conversion_rate)
        
        # Deduct eco points from user
        user.eco_points -= eco_points
        user.save(update_fields=['eco_points'])
        
        # Record eco point transaction
        EcoPointTransaction.objects.create(
            user=user,
            points=-eco_points,
            reason=f"Donated to {cause.name}"
        )
        
        # Create donation record
        donation = UserDonation.objects.create(
            user=user,
            cause=cause,
            eco_points_spent=eco_points,
            donation_amount=donation_amount
        )
        
        # Update cause total
        cause.total_donated += donation_amount
        cause.save(update_fields=['total_donated'])
        
        # Create notification
        Notification.objects.create(
            user=user,
            notification_type=Notification.TYPE_COMPLETE,
            title="🌟 Donation Successful!",
            message=f"You donated ₹{donation_amount:.2f} to {cause.name}. Thank you for making a difference!"
        )
        
        serializer = self.get_serializer(donation)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['GET'])
    def my_impact(self, request):
        """Get user's total donation impact"""
        donations = self.get_queryset()
        total_points_donated = sum(d.eco_points_spent for d in donations)
        total_amount_donated = sum(d.donation_amount for d in donations)
        
        return Response({
            'total_donations': donations.count(),
            'total_points_donated': total_points_donated,
            'total_amount_donated': float(total_amount_donated),
            'recent_donations': UserDonationSerializer(donations[:5], many=True).data
        })