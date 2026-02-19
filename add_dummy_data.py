"""
Script to add dummy data to the FoodLoop database
This will create sample users, donations, requests, reviews, and notifications
"""
import os
import django
from datetime import datetime, timedelta
import random

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'foodloop_backend.settings')
django.setup()

from django.contrib.auth.models import User as AuthUser
from foodapp.models import User, Donation, Request, ReceiverInfo, Review, Notification

def create_dummy_users():
    """Create dummy users"""
    print("Creating dummy users...")
    
    users_data = [
        {
            'name': 'John Doe',
            'email': 'john.doe@example.com',
            'phone': '9876543210',
            'password': 'password123'
        },
        {
            'name': 'Jane Smith',
            'email': 'jane.smith@example.com',
            'phone': '9876543211',
            'password': 'password123'
        },
        {
            'name': 'Mike Johnson',
            'email': 'mike.johnson@example.com',
            'phone': '9876543212',
            'password': 'password123'
        },
        {
            'name': 'Sarah Wilson',
            'email': 'sarah.wilson@example.com',
            'phone': '9876543213',
            'password': 'password123'
        },
        {
            'name': 'David Brown',
            'email': 'david.brown@example.com',
            'phone': '9876543214',
            'password': 'password123'
        },
        {
            'name': 'Lisa Davis',
            'email': 'lisa.davis@example.com',
            'phone': '9876543215',
            'password': 'password123'
        }
    ]
    
    created_users = []
    
    for user_data in users_data:
        # Create Django auth user
        if not AuthUser.objects.filter(username=user_data['email']).exists():
            auth_user = AuthUser.objects.create_user(
                username=user_data['email'],
                email=user_data['email'],
                password=user_data['password'],
                first_name=user_data['name']
            )
            print(f"Created auth user: {user_data['email']}")
        
        # Create custom user
        if not User.objects.filter(email=user_data['email']).exists():
            custom_user = User.objects.create(
                name=user_data['name'],
                email=user_data['email'],
                phone=user_data['phone'],
                password='hashed'
            )
            created_users.append(custom_user)
            print(f"Created custom user: {user_data['name']}")
    
    return created_users

def create_dummy_donations():
    """Create dummy donations"""
    print("Creating dummy donations...")
    
    users = User.objects.all()
    if not users:
        print("No users found. Creating users first...")
        users = create_dummy_users()
    
    food_items = [
        'Biryani', 'Pizza', 'Fried Rice', 'Pasta', 'Sandwiches', 
        'Curry and Rice', 'Noodles', 'Burgers', 'Salad', 'Soup',
        'Dosa', 'Idli', 'Chapati', 'Dal Rice', 'Chicken Curry'
    ]
    
    locations = [
        'Chennai Central', 'T. Nagar', 'Anna Nagar', 'Velachery', 
        'Adyar', 'Mylapore', 'Guindy', 'Tambaram', 'Porur', 'OMR'
    ]
    
    food_types = ['vegetarian', 'non-vegetarian']
    delivery_options = ['self-delivery', 'volunteer-pickup']
    statuses = ['available', 'requested', 'accepted']
    
    donations_data = []
    
    for i in range(15):  # Create 15 dummy donations
        user = random.choice(users)
        food_item = random.choice(food_items)
        location = random.choice(locations)
        
        # Random dates
        base_date = datetime.now()
        meal_prepared = base_date - timedelta(hours=random.randint(1, 6))
        pickup_time = base_date + timedelta(hours=random.randint(1, 12))
        expiry_time = pickup_time + timedelta(hours=random.randint(2, 8))
        
        donation_data = {
            'donor_email': user.email,
            'donor_name': user.name,
            'food_item': food_item,
            'quantity': random.randint(5, 50),
            'meal_prepared_time': meal_prepared,
            'location': location,
            'pickup_time': pickup_time,
            'expiry_time': expiry_time,
            'contact_number': user.phone,
            'donating_food': food_item,
            'food_type': random.choice(food_types),
            'delivery_option': random.choice(delivery_options),
            'status': random.choice(statuses)
        }
        
        donation = Donation.objects.create(**donation_data)
        donations_data.append(donation)
        print(f"Created donation: {food_item} by {user.name}")
    
    return donations_data

def create_dummy_requests():
    """Create dummy requests"""
    print("Creating dummy requests...")
    
    donations = Donation.objects.filter(status__in=['requested', 'accepted'])
    users = User.objects.all()
    
    if not donations:
        print("No donations found for requests")
        return []
    
    requests_data = []
    
    for donation in donations[:8]:  # Create requests for first 8 donations
        # Pick a random receiver (not the donor)
        receivers = [u for u in users if u.email != donation.donor_email]
        if not receivers:
            continue
            
        receiver = random.choice(receivers)
        
        request_data = {
            'donation': donation,
            'receiver_email': receiver.email,
            'receiver_name': receiver.name,
            'food_item': donation.food_item,
            'quantity': donation.quantity,
            'location': donation.location,
            'donor_name': donation.donor_name,
            'status': 'accepted' if donation.status == 'accepted' else 'requested'
        }
        
        request = Request.objects.create(**request_data)
        requests_data.append(request)
        print(f"Created request: {receiver.name} requested {donation.food_item}")
    
    return requests_data

def create_dummy_receiver_info():
    """Create dummy receiver information"""
    print("Creating dummy receiver info...")
    
    users = User.objects.all()
    locations = [
        'Chennai Central', 'T. Nagar', 'Anna Nagar', 'Velachery', 
        'Adyar', 'Mylapore', 'Guindy', 'Tambaram'
    ]
    
    for user in users[:4]:  # Create receiver info for first 4 users
        if not ReceiverInfo.objects.filter(user_email=user.email).exists():
            receiver_info = ReceiverInfo.objects.create(
                user_email=user.email,
                name=user.name,
                email=user.email,
                contact=user.phone,
                location=random.choice(locations),
                amount=random.randint(5, 20),
                delivery_option=random.choice(['self-delivery', 'volunteer-pickup'])
            )
            print(f"Created receiver info for: {user.name}")

def create_dummy_reviews():
    """Create dummy reviews"""
    print("Creating dummy reviews...")
    
    accepted_requests = Request.objects.filter(status='accepted')
    
    for request in accepted_requests[:5]:  # Create reviews for first 5 accepted requests
        rating = random.randint(3, 5)  # Good ratings
        comments = [
            "Great food quality and timely pickup!",
            "Very helpful donor, food was fresh and delicious.",
            "Excellent initiative, helped us a lot during tough times.",
            "Food was well-packaged and still warm. Thank you!",
            "Amazing experience, will definitely use this platform again."
        ]
        
        review = Review.objects.create(
            donation=request.donation,
            reviewer_email=request.receiver_email,
            reviewer_name=request.receiver_name,
            donor_email=request.donation.donor_email,
            rating=rating,
            comment=random.choice(comments)
        )
        print(f"Created review: {rating} stars for {request.donation.food_item}")

def create_dummy_notifications():
    """Create dummy notifications"""
    print("Creating dummy notifications...")
    
    users = User.objects.all()
    donations = Donation.objects.all()
    
    notification_templates = [
        {
            'title': 'New Donation Request',
            'message': 'Someone has requested your donation: {food_item}'
        },
        {
            'title': 'Donation Accepted',
            'message': 'Your donation {food_item} has been accepted!'
        },
        {
            'title': 'Pickup Reminder',
            'message': 'Don\'t forget to pickup your food donation today!'
        },
        {
            'title': 'Thank You',
            'message': 'Thank you for your generous donation of {food_item}'
        }
    ]
    
    for user in users:
        # Create 2-3 notifications per user
        user_donations = [d for d in donations if d.donor_email == user.email]
        
        for i in range(random.randint(1, 3)):
            if user_donations:
                donation = random.choice(user_donations)
                template = random.choice(notification_templates)
                
                notification = Notification.objects.create(
                    user_email=user.email,
                    title=template['title'],
                    message=template['message'].format(food_item=donation.food_item),
                    is_read=random.choice([True, False])
                )
                print(f"Created notification for {user.name}: {template['title']}")

def main():
    """Main function to create all dummy data"""
    print("=" * 60)
    print("ADDING DUMMY DATA TO FOODLOOP DATABASE")
    print("=" * 60)
    
    try:
        # Create data in order (dependencies)
        users = create_dummy_users()
        donations = create_dummy_donations()
        requests = create_dummy_requests()
        create_dummy_receiver_info()
        create_dummy_reviews()
        create_dummy_notifications()
        
        print("\n" + "=" * 60)
        print("DUMMY DATA CREATION COMPLETE!")
        print("=" * 60)
        
        # Summary
        print(f"✅ Users created: {User.objects.count()}")
        print(f"✅ Auth users created: {AuthUser.objects.count()}")
        print(f"✅ Donations created: {Donation.objects.count()}")
        print(f"✅ Requests created: {Request.objects.count()}")
        print(f"✅ Receiver info created: {ReceiverInfo.objects.count()}")
        print(f"✅ Reviews created: {Review.objects.count()}")
        print(f"✅ Notifications created: {Notification.objects.count()}")
        
        print("\n📊 SAMPLE DATA OVERVIEW:")
        print("Available donations:", Donation.objects.filter(status='available').count())
        print("Requested donations:", Donation.objects.filter(status='requested').count())
        print("Accepted donations:", Donation.objects.filter(status='accepted').count())
        
        print("\n🔐 TEST LOGIN CREDENTIALS:")
        print("Email: john.doe@example.com | Password: password123")
        print("Email: jane.smith@example.com | Password: password123")
        print("Email: mike.johnson@example.com | Password: password123")
        
        print("\n🌐 You can now test the application at: http://127.0.0.1:8000")
        print("✅ Database populated successfully!")
        
    except Exception as e:
        print(f"❌ Error creating dummy data: {str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    main()