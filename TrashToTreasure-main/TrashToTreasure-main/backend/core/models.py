from django.conf import settings
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
from decimal import Decimal


class User(AbstractUser):
    class Roles(models.TextChoices):
        DONOR = "donor", "Donor"
        RECEIVER = "receiver", "Receiver"

    role = models.CharField(max_length=10, choices=Roles.choices)
    # quick balance reference; transactions are recorded in EcoPointTransaction
    eco_points = models.IntegerField(default=0)
    # Profile fields
    profile_picture = models.ImageField(upload_to="profiles/", blank=True, null=True)
    address = models.TextField(blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)

    def __str__(self):
        return f"{self.username} ({self.role})"


class EcoPointTransaction(models.Model):
    """
    Records eco point changes for audit and history.
    Positive points = earned, Negative = redeemed/removed.
    """
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="eco_transactions")
    points = models.IntegerField()
    reason = models.CharField(max_length=255, blank=True)
    product = models.ForeignKey('Product', on_delete=models.SET_NULL, null=True, blank=True, related_name="transactions")
    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"{self.user.username}: {self.points} pts @ {self.created_at.isoformat()}"


class Product(models.Model):
    CONDITION_NEW = "new"
    CONDITION_LIKE_NEW = "like_new"
    CONDITION_GOOD = "good"
    CONDITION_FAIR = "fair"
    CONDITION_POOR = "poor"

    CONDITION_CHOICES = [
        (CONDITION_NEW, "New"),
        (CONDITION_LIKE_NEW, "Like New"),
        (CONDITION_GOOD, "Good"),
        (CONDITION_FAIR, "Fair"),
        (CONDITION_POOR, "Poor"),
    ]

    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="products")
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    condition = models.CharField(max_length=20, choices=CONDITION_CHOICES)
    price = models.DecimalField(max_digits=10, decimal_places=2)  # base price set by donor
    photo = models.ImageField(upload_to="products/", blank=True, null=True)
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    # optionally store a cached platform fee if desired; can also be computed dynamically
    cached_platform_fee = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def platform_fee_amount(self):
        """
        Compute platform fee using a project-wide percent setting.
        Default margin is 10% if not configured.
        """
        percent = getattr(settings, "PLATFORM_MARGIN_PERCENT", 10)
        fee = (Decimal(percent) / Decimal(100)) * self.price
        return fee.quantize(Decimal("0.01"))

    def total_price(self):
        return (self.price + self.platform_fee_amount()).quantize(Decimal("0.01"))

    def __str__(self):
        return f"{self.title} ({self.owner.username})"


class ProductImage(models.Model):
    """
    Multiple images for a single product.
    """
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="products/")
    order = models.IntegerField(default=0)  # To maintain image order
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order", "created_at"]

    def __str__(self):
        return f"Image {self.order} for {self.product.title}"


class ClaimTransaction(models.Model):
    """
    Tracks the complete lifecycle of a claimed product from claim to completion.
    """
    STATUS_PENDING = "pending"
    STATUS_READY = "ready_for_pickup"
    STATUS_IN_TRANSIT = "in_transit"
    STATUS_COMPLETED = "completed"
    STATUS_CANCELLED = "cancelled"

    STATUS_CHOICES = [
        (STATUS_PENDING, "Pending"),
        (STATUS_READY, "Ready for Pickup"),
        (STATUS_IN_TRANSIT, "In Transit"),
        (STATUS_COMPLETED, "Completed"),
        (STATUS_CANCELLED, "Cancelled"),
    ]

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="claims")
    donor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="donations_given")
    receiver = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="donations_received")
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING)
    
    claimed_at = models.DateTimeField(default=timezone.now)
    ready_at = models.DateTimeField(null=True, blank=True)
    in_transit_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    # Confirmation flags
    receiver_confirmed = models.BooleanField(default=False)
    donor_confirmed = models.BooleanField(default=False)
    
    # Ratings (1-5 stars)
    donor_rating = models.IntegerField(null=True, blank=True)
    receiver_rating = models.IntegerField(null=True, blank=True)
    donor_review = models.TextField(blank=True)
    receiver_review = models.TextField(blank=True)
    
    class Meta:
        ordering = ["-claimed_at"]
    
    def __str__(self):
        return f"{self.product.title} - {self.donor.username} → {self.receiver.username} ({self.status})"


class Message(models.Model):
    """
    Chat messages between donor and receiver for a specific claim transaction.
    """
    claim = models.ForeignKey(ClaimTransaction, on_delete=models.CASCADE, related_name="messages")
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="sent_messages")
    content = models.TextField()
    created_at = models.DateTimeField(default=timezone.now)
    is_read = models.BooleanField(default=False)
    
    class Meta:
        ordering = ["created_at"]
    
    def __str__(self):
        return f"{self.sender.username}: {self.content[:50]}"


class Notification(models.Model):
    """
    Push notifications for various events (claim, status updates, messages, etc.)
    """
    TYPE_CLAIM = "claim"
    TYPE_STATUS = "status_update"
    TYPE_MESSAGE = "message"
    TYPE_RATING = "rating"
    TYPE_COMPLETE = "complete"

    TYPE_CHOICES = [
        (TYPE_CLAIM, "Claim"),
        (TYPE_STATUS, "Status Update"),
        (TYPE_MESSAGE, "Message"),
        (TYPE_RATING, "Rating"),
        (TYPE_COMPLETE, "Complete"),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications")
    notification_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    title = models.CharField(max_length=200)
    message = models.TextField()
    claim = models.ForeignKey(ClaimTransaction, on_delete=models.CASCADE, null=True, blank=True, related_name="notifications")
    
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        ordering = ["-created_at"]
    
    def __str__(self):
        return f"{self.user.username}: {self.title}"


class Badge(models.Model):
    """
    Achievement badges that users can earn based on eco points and activity.
    """
    TIER_BRONZE = "bronze"
    TIER_SILVER = "silver"
    TIER_GOLD = "gold"
    TIER_PLATINUM = "platinum"
    TIER_DIAMOND = "diamond"

    TIER_CHOICES = [
        (TIER_BRONZE, "Bronze"),
        (TIER_SILVER, "Silver"),
        (TIER_GOLD, "Gold"),
        (TIER_PLATINUM, "Platinum"),
        (TIER_DIAMOND, "Diamond"),
    ]

    name = models.CharField(max_length=100)
    description = models.TextField()
    tier = models.CharField(max_length=20, choices=TIER_CHOICES)
    icon = models.CharField(max_length=10, default="🏆")  # Emoji icon
    points_required = models.IntegerField()
    color = models.CharField(max_length=7, default="#4CAF50")  # Hex color code
    
    class Meta:
        ordering = ["points_required"]
    
    def __str__(self):
        return f"{self.icon} {self.name} ({self.points_required} points)"


class UserBadge(models.Model):
    """
    Junction table tracking which badges users have earned.
    """
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="earned_badges")
    badge = models.ForeignKey(Badge, on_delete=models.CASCADE, related_name="users")
    earned_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        unique_together = ["user", "badge"]
        ordering = ["-earned_at"]
    
    def __str__(self):
        return f"{self.user.username} earned {self.badge.name}"


class DonationCause(models.Model):
    """
    Charitable causes that users can donate their eco points to.
    """
    name = models.CharField(max_length=200)
    description = models.TextField()
    organization = models.CharField(max_length=200)
    icon = models.CharField(max_length=10, default="🌍")  # Emoji icon
    conversion_rate = models.IntegerField(default=100, help_text="Eco points needed for $1 donation")
    is_active = models.BooleanField(default=True)
    total_donated = models.DecimalField(max_digits=10, decimal_places=2, default=0)  # USD
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ["name"]
    
    def __str__(self):
        return f"{self.icon} {self.name} - {self.organization}"


class UserDonation(models.Model):
    """
    Tracks user donations to charitable causes.
    """
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="donations")
    cause = models.ForeignKey(DonationCause, on_delete=models.CASCADE, related_name="donations")
    eco_points_spent = models.IntegerField()
    donation_amount = models.DecimalField(max_digits=10, decimal_places=2)  # USD equivalent
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        ordering = ["-created_at"]
    
    def __str__(self):
        return f"{self.user.username} donated ${self.donation_amount} to {self.cause.name}"