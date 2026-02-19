from django.urls import path
from . import views

urlpatterns = [
    # Main page
    path('', views.home, name='home'),
    
    # User authentication
    path('api/register/', views.register_user, name='register_user'),
    path('api/login/', views.login_user, name='login_user'),
    path('api/logout/', views.logout_user, name='logout_user'),
    path('api/check-auth/', views.check_auth, name='check_auth'),
    
    # Donations
    path('api/donations/create/', views.create_donation, name='create_donation'),
    path('api/donations/list/', views.list_donations, name='list_donations'),
    path('api/donations/cancel/', views.cancel_donation, name='cancel_donation'),
    
    # Requests
    path('api/requests/create/', views.request_donation, name='request_donation'),
    path('api/requests/list/', views.list_requests, name='list_requests'),
    path('api/requests/accept/', views.accept_request, name='accept_request'),
    path('api/requests/reject/', views.reject_request, name='reject_request'),
    
    # Receiver info
    path('api/receiver/save/', views.save_receiver_info, name='save_receiver_info'),
    path('api/receiver/get/', views.get_receiver_info, name='get_receiver_info'),
    
    # Reviews
    path('api/reviews/submit/', views.submit_review, name='submit_review'),
    path('api/reviews/list/', views.list_reviews, name='list_reviews'),
    
    # Notifications
    path('api/notifications/list/', views.list_notifications, name='list_notifications'),
    path('api/notifications/mark-read/', views.mark_notification_read, name='mark_notification_read'),
    path('api/notifications/clear/', views.clear_notifications, name='clear_notifications'),
    
    # Admin
    path('api/admin/stats/', views.admin_stats, name='admin_stats'),
]
