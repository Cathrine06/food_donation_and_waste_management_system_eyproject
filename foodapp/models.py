from django.db import models

class User(models.Model):
    name = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20)
    password = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.name
    
    class Meta:
        db_table = 'users'


class Donation(models.Model):
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('requested', 'Requested'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
        ('completed', 'Completed'),
    ]
    
    FOOD_TYPE_CHOICES = [
        ('vegetarian', 'Vegetarian'),
        ('non-vegetarian', 'Non-Vegetarian'),
    ]
    
    DELIVERY_CHOICES = [
        ('self-delivery', 'Self Delivery'),
        ('volunteer-pickup', 'Volunteer Pickup'),
    ]
    
    donor_email = models.EmailField()
    donor_name = models.CharField(max_length=255)
    food_item = models.CharField(max_length=255)
    quantity = models.IntegerField()
    meal_prepared_time = models.DateTimeField()
    location = models.CharField(max_length=500)
    pickup_time = models.DateTimeField()
    expiry_time = models.DateTimeField()
    contact_number = models.CharField(max_length=20)
    donating_food = models.CharField(max_length=500)
    food_type = models.CharField(max_length=20, choices=FOOD_TYPE_CHOICES)
    delivery_option = models.CharField(max_length=20, choices=DELIVERY_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.food_item} by {self.donor_name}"
    
    class Meta:
        db_table = 'donations'
        ordering = ['-created_at']


class Request(models.Model):
    STATUS_CHOICES = [
        ('requested', 'Requested'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
    ]
    
    donation = models.ForeignKey(Donation, on_delete=models.CASCADE, related_name='requests')
    receiver_email = models.EmailField()
    receiver_name = models.CharField(max_length=255, default='')
    food_item = models.CharField(max_length=255)
    quantity = models.IntegerField()
    location = models.CharField(max_length=500)
    donor_name = models.CharField(max_length=255)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='requested')
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Request for {self.food_item} by {self.receiver_email}"
    
    class Meta:
        db_table = 'requests'
        ordering = ['-created_at']


class ReceiverInfo(models.Model):
    DELIVERY_CHOICES = [
        ('self-delivery', 'Self Delivery'),
        ('volunteer-pickup', 'Volunteer Pickup'),
    ]
    
    user_email = models.EmailField(unique=True)
    name = models.CharField(max_length=255)
    email = models.EmailField()
    contact = models.CharField(max_length=20)
    location = models.CharField(max_length=500)
    amount = models.IntegerField(null=True, blank=True)
    delivery_option = models.CharField(max_length=20, choices=DELIVERY_CHOICES, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Receiver Info: {self.name}"
    
    class Meta:
        db_table = 'receiver_info'


class Review(models.Model):
    donation = models.ForeignKey(Donation, on_delete=models.CASCADE, related_name='reviews')
    reviewer_email = models.EmailField()
    reviewer_name = models.CharField(max_length=255)
    donor_email = models.EmailField()
    rating = models.IntegerField()
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Review by {self.reviewer_name} - {self.rating} stars"
    
    class Meta:
        db_table = 'reviews'
        ordering = ['-created_at']


class Notification(models.Model):
    user_email = models.EmailField()
    title = models.CharField(max_length=255)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Notification for {self.user_email}: {self.title}"
    
    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']
