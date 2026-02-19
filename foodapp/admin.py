from django.contrib import admin
from .models import User, Donation, Request, ReceiverInfo, Review, Notification


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'email', 'phone', 'created_at')
    search_fields = ('name', 'email', 'phone')
    list_filter = ('created_at',)


@admin.register(Donation)
class DonationAdmin(admin.ModelAdmin):
    list_display = ('id', 'food_item', 'donor_name', 'quantity', 'status', 'created_at')
    search_fields = ('food_item', 'donor_name', 'donor_email', 'location')
    list_filter = ('status', 'food_type', 'delivery_option', 'created_at')


@admin.register(Request)
class RequestAdmin(admin.ModelAdmin):
    list_display = ('id', 'food_item', 'receiver_email', 'donor_name', 'status', 'created_at')
    search_fields = ('food_item', 'receiver_email', 'donor_name')
    list_filter = ('status', 'created_at')


@admin.register(ReceiverInfo)
class ReceiverInfoAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'email', 'contact', 'location', 'created_at')
    search_fields = ('name', 'email', 'contact', 'location')
    list_filter = ('created_at',)


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('id', 'reviewer_name', 'donor_email', 'rating', 'created_at')
    search_fields = ('reviewer_name', 'reviewer_email', 'donor_email')
    list_filter = ('rating', 'created_at')


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('id', 'user_email', 'title', 'is_read', 'created_at')
    search_fields = ('user_email', 'title', 'message')
    list_filter = ('is_read', 'created_at')
