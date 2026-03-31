from django.contrib import admin
from .models import User, Product, ProductImage, EcoPointTransaction


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'owner', 'price', 'condition', 'is_available', 'created_at']
    list_filter = ['is_available', 'condition', 'created_at']
    search_fields = ['title', 'description', 'owner__username']
    inlines = [ProductImageInline]


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ['id', 'product', 'order', 'created_at']
    list_filter = ['created_at']


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['id', 'username', 'email', 'role', 'eco_points']
    list_filter = ['role']
    search_fields = ['username', 'email']


@admin.register(EcoPointTransaction)
class EcoPointTransactionAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'points', 'reason', 'created_at']
    list_filter = ['created_at']
    search_fields = ['user__username', 'reason']
