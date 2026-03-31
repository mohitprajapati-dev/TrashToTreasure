from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Product, EcoPointTransaction, ProductImage, ClaimTransaction, Message, Notification,
    Badge, UserBadge, DonationCause, UserDonation
)

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, min_length=8)
    role = serializers.ChoiceField(choices=User.Roles.choices)
    profile_picture = serializers.SerializerMethodField()
    current_badge = serializers.SerializerMethodField()
    next_badge = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "username", "email", "password", "first_name", "last_name", "role", "eco_points", "profile_picture", "address", "latitude", "longitude", "current_badge", "next_badge"]
        read_only_fields = ["id", "eco_points"]

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

    def get_profile_picture(self, obj):
        request = self.context.get('request')
        if obj.profile_picture:
            url = obj.profile_picture.url
            if request:
                return request.build_absolute_uri(url)
            return url
        return None

    def get_current_badge(self, obj):
        """Return the user's highest earned badge"""
        from .models import Badge
        user_badges = obj.earned_badges.select_related('badge').order_by('-badge__points_required')
        if user_badges.exists():
            return BadgeSerializer(user_badges[0].badge).data
        return None

    def get_next_badge(self, obj):
        """Return the next badge the user can earn"""
        from .models import Badge
        next_badges = Badge.objects.filter(points_required__gt=obj.eco_points).order_by('points_required')
        if next_badges.exists():
            return BadgeSerializer(next_badges[0]).data
        return None


class ProductImageSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()
    
    class Meta:
        model = ProductImage
        fields = ["id", "image", "order"]
        read_only_fields = ["id"]
    
    def get_image(self, obj):
        """Return absolute URL for the image"""
        request = self.context.get('request')
        if obj.image:
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None


class ProductSerializer(serializers.ModelSerializer):
    owner = serializers.ReadOnlyField(source="owner.username")
    photo = serializers.SerializerMethodField()  # Changed to method field to get first image
    images = ProductImageSerializer(many=True, read_only=True)
    platform_fee = serializers.SerializerMethodField()
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "owner",
            "title",
            "description",
            "condition",
            "price",
            "platform_fee",
            "total_price",
            "photo",
            "images",
            "is_available",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "owner", "platform_fee", "total_price", "is_available", "created_at", "updated_at"]

    def get_photo(self, obj):
        """Return the first image URL if available"""
        if obj.images.exists():
            request = self.context.get('request')
            image_url = obj.images.first().image.url
            if request:
                return request.build_absolute_uri(image_url)
            return image_url
        elif obj.photo:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.photo.url)
            return obj.photo.url
        return None

    def get_platform_fee(self, obj):
        return "{:.2f}".format(obj.platform_fee_amount())

    def get_total_price(self, obj):
        return "{:.2f}".format(obj.total_price())

class EcoPointTransactionSerializer(serializers.ModelSerializer):
    user = serializers.ReadOnlyField(source="user.username")
    product_title = serializers.SerializerMethodField()
    product_id = serializers.ReadOnlyField(source="product.id")

    class Meta:
        model = EcoPointTransaction
        fields = ["id", "user", "points", "reason", "product_id", "product_title", "created_at"]
        read_only_fields = ["id", "created_at"]
    
    def get_product_title(self, obj):
        """Return product title if available"""
        if obj.product:
            return obj.product.title
        return None


class ClaimTransactionSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    donor = UserSerializer(read_only=True)
    receiver = UserSerializer(read_only=True)
    donor_username = serializers.ReadOnlyField(source="donor.username")
    receiver_username = serializers.ReadOnlyField(source="receiver.username")
    unread_message_count = serializers.SerializerMethodField()

    class Meta:
        model = ClaimTransaction
        fields = [
            "id", "product", "donor", "receiver", "donor_username", "receiver_username",
            "status", "claimed_at", "ready_at", "in_transit_at", "completed_at",
            "receiver_confirmed", "donor_confirmed",
            "donor_rating", "receiver_rating", "donor_review", "receiver_review",
            "unread_message_count"
        ]
        read_only_fields = ["id", "claimed_at", "ready_at", "in_transit_at", "completed_at"]
    
    def get_unread_message_count(self, obj):
        """Return count of unread messages for current user"""
        request = self.context.get('request')
        if request and request.user:
            return obj.messages.filter(is_read=False).exclude(sender=request.user).count()
        return 0


class MessageSerializer(serializers.ModelSerializer):
    sender_username = serializers.ReadOnlyField(source="sender.username")
    sender_role = serializers.ReadOnlyField(source="sender.role")

    class Meta:
        model = Message
        fields = ["id", "claim", "sender", "sender_username", "sender_role", "content", "created_at", "is_read"]
        read_only_fields = ["id", "sender", "created_at"]


class NotificationSerializer(serializers.ModelSerializer):
    claim_id = serializers.ReadOnlyField(source="claim.id")

    class Meta:
        model = Notification
        fields = ["id", "notification_type", "title", "message", "claim_id", "is_read", "created_at"]
        read_only_fields = ["id", "created_at"]


class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = ["id", "name", "description", "tier", "icon", "points_required", "color"]
        read_only_fields = ["id"]


class UserBadgeSerializer(serializers.ModelSerializer):
    badge = BadgeSerializer(read_only=True)

    class Meta:
        model = UserBadge
        fields = ["id", "badge", "earned_at"]
        read_only_fields = ["id", "earned_at"]


class DonationCauseSerializer(serializers.ModelSerializer):
    class Meta:
        model = DonationCause
        fields = ["id", "name", "description", "organization", "icon", "conversion_rate", "is_active", "total_donated", "created_at"]
        read_only_fields = ["id", "total_donated", "created_at"]


class UserDonationSerializer(serializers.ModelSerializer):
    cause = DonationCauseSerializer(read_only=True)
    cause_id = serializers.IntegerField(write_only=True)
    username = serializers.ReadOnlyField(source="user.username")

    class Meta:
        model = UserDonation
        fields = ["id", "username", "cause", "cause_id", "eco_points_spent", "donation_amount", "created_at"]
        read_only_fields = ["id", "username", "donation_amount", "created_at"]


class LeaderboardUserSerializer(serializers.ModelSerializer):
    """Serializer for leaderboard display with badges"""
    profile_picture = serializers.SerializerMethodField()
    badges = serializers.SerializerMethodField()
    rank = serializers.IntegerField(read_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "first_name", "last_name", "role", "eco_points", "profile_picture", "badges", "rank"]
        read_only_fields = ["id", "eco_points"]

    def get_profile_picture(self, obj):
        request = self.context.get('request')
        if obj.profile_picture:
            url = obj.profile_picture.url
            if request:
                return request.build_absolute_uri(url)
            return url
        return None

    def get_badges(self, obj):
        """Return the user's highest tier badge"""
        user_badges = obj.earned_badges.select_related('badge').order_by('-badge__points_required')[:1]
        if user_badges:
            return BadgeSerializer(user_badges[0].badge).data
        return None