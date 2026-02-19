from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User as AuthUser
from django.contrib.auth.decorators import login_required
import json
from datetime import datetime
from .models import User, Donation, Request, ReceiverInfo, Review, Notification


def home(request):
    """Render the main index.html page"""
    return render(request, 'index.html')


@csrf_exempt
@require_http_methods(["POST"])
def register_user(request):
    """Register a new user with Django's authentication system"""
    try:
        data = json.loads(request.body)
        name = data.get('name')
        email = data.get('email')
        phone = data.get('phone')
        password = data.get('password')
        
        if not all([name, email, phone, password]):
            return JsonResponse({'success': False, 'message': 'All fields are required'}, status=400)
        
        # Check if user already exists in Django's auth system
        if AuthUser.objects.filter(username=email).exists():
            return JsonResponse({'success': False, 'message': 'Email already registered'}, status=400)
        
        # Check if user already exists in custom User model
        if User.objects.filter(email=email).exists():
            return JsonResponse({'success': False, 'message': 'Email already registered'}, status=400)
        
        # Create Django auth user with hashed password
        auth_user = AuthUser.objects.create_user(
            username=email,  # Using email as username
            email=email,
            password=password,  # Django automatically hashes this
            first_name=name
        )
        
        # Create custom user record for additional fields
        user = User.objects.create(
            name=name,
            email=email,
            phone=phone,
            password='hashed'  # Store placeholder since real password is in auth_user
        )
        
        # Automatically log in the user after registration
        login(request, auth_user)
        
        return JsonResponse({
            'success': True,
            'message': 'Registration successful',
            'user': {
                'id': user.id,
                'name': user.name,
                'email': user.email,
                'phone': user.phone
            }
        })
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def login_user(request):
    """Login user with Django's authentication system"""
    try:
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        
        if not all([email, password]):
            return JsonResponse({'success': False, 'message': 'Email and password are required'}, status=400)
        
        # Authenticate user using Django's authenticate method
        # We use email as username since that's how we registered
        user = authenticate(request, username=email, password=password)
        
        if user is not None:
            # User credentials are valid
            login(request, user)
            
            # Get additional user info from custom User model
            try:
                custom_user = User.objects.get(email=email)
                return JsonResponse({
                    'success': True,
                    'message': 'Login successful',
                    'user': {
                        'id': custom_user.id,
                        'name': custom_user.name,
                        'email': custom_user.email,
                        'phone': custom_user.phone
                    }
                })
            except User.DoesNotExist:
                # If custom user doesn't exist, create it from auth user
                custom_user = User.objects.create(
                    name=user.first_name or user.username,
                    email=email,
                    phone='',
                    password='hashed'
                )
                return JsonResponse({
                    'success': True,
                    'message': 'Login successful',
                    'user': {
                        'id': custom_user.id,
                        'name': custom_user.name,
                        'email': custom_user.email,
                        'phone': custom_user.phone
                    }
                })
        else:
            # Invalid credentials
            return JsonResponse({
                'success': False, 
                'message': 'Invalid username or password'
            }, status=401)
            
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def logout_user(request):
    """Logout user"""
    try:
        logout(request)
        return JsonResponse({
            'success': True,
            'message': 'Logout successful'
        })
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@require_http_methods(["GET"])
def check_auth(request):
    """Check if user is authenticated"""
    if request.user.is_authenticated:
        try:
            custom_user = User.objects.get(email=request.user.email)
            return JsonResponse({
                'authenticated': True,
                'user': {
                    'id': custom_user.id,
                    'name': custom_user.name,
                    'email': custom_user.email,
                    'phone': custom_user.phone
                }
            })
        except User.DoesNotExist:
            return JsonResponse({
                'authenticated': True,
                'user': {
                    'email': request.user.email,
                    'name': request.user.first_name or request.user.username
                }
            })
    else:
        return JsonResponse({'authenticated': False})


@csrf_exempt
@require_http_methods(["POST"])
def create_donation(request):
    """Create a new food donation"""
    try:
        data = json.loads(request.body)
        
        donation = Donation.objects.create(
            donor_email=data.get('donor_email'),
            donor_name=data.get('donor_name'),
            food_item=data.get('food_item'),
            quantity=data.get('quantity'),
            meal_prepared_time=data.get('meal_prepared_time'),
            location=data.get('location'),
            pickup_time=data.get('pickup_time'),
            expiry_time=data.get('expiry_time'),
            contact_number=data.get('contact_number'),
            donating_food=data.get('donating_food'),
            food_type=data.get('food_type'),
            delivery_option=data.get('delivery_option'),
            status='available'
        )
        
        return JsonResponse({
            'success': True,
            'message': 'Donation created successfully',
            'donation': {
                'id': donation.id,
                'food_item': donation.food_item,
                'quantity': donation.quantity,
                'status': donation.status
            }
        })
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@require_http_methods(["GET"])
def list_donations(request):
    """List all available donations"""
    try:
        email = request.GET.get('email', '')
        status = request.GET.get('status', 'available')
        
        if email:
            # Get donations by specific donor
            donations = Donation.objects.filter(donor_email=email)
        else:
            # Get all donations with specific status
            donations = Donation.objects.filter(status=status)
        
        donations_list = []
        for donation in donations:
            donations_list.append({
                'id': donation.id,
                'donor_email': donation.donor_email,
                'donor_name': donation.donor_name,
                'food_item': donation.food_item,
                'quantity': donation.quantity,
                'meal_prepared_time': donation.meal_prepared_time.isoformat(),
                'location': donation.location,
                'pickup_time': donation.pickup_time.isoformat(),
                'expiry_time': donation.expiry_time.isoformat(),
                'contact_number': donation.contact_number,
                'donating_food': donation.donating_food,
                'food_type': donation.food_type,
                'delivery_option': donation.delivery_option,
                'status': donation.status,
                'created_at': donation.created_at.isoformat()
            })
        
        return JsonResponse({
            'success': True,
            'donations': donations_list
        })
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def request_donation(request):
    """Request a donation"""
    try:
        data = json.loads(request.body)
        donation_id = data.get('donation_id')
        receiver_email = data.get('receiver_email')
        receiver_name = data.get('receiver_name', '')
        
        # Get the donation
        donation = Donation.objects.get(id=donation_id)
        
        # Create request
        donation_request = Request.objects.create(
            donation=donation,
            receiver_email=receiver_email,
            receiver_name=receiver_name,
            food_item=donation.food_item,
            quantity=donation.quantity,
            location=donation.location,
            donor_name=donation.donor_name,
            status='requested'
        )
        
        # Update donation status
        donation.status = 'requested'
        donation.save()
        
        # Create notification for donor
        Notification.objects.create(
            user_email=donation.donor_email,
            title='New Pickup Request',
            message=f'{receiver_email} has requested to pickup your donation: {donation.food_item}'
        )
        
        return JsonResponse({
            'success': True,
            'message': 'Request sent successfully',
            'request': {
                'id': donation_request.id,
                'status': donation_request.status
            }
        })
    except Donation.DoesNotExist:
        return JsonResponse({'success': False, 'message': 'Donation not found'}, status=404)
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def accept_request(request):
    """Accept a donation request"""
    try:
        data = json.loads(request.body)
        donation_id = data.get('donation_id')
        request_id = data.get('request_id')
        
        # Get the request
        donation_request = Request.objects.get(id=request_id)
        donation = Donation.objects.get(id=donation_id)
        
        # Update request status
        donation_request.status = 'accepted'
        donation_request.save()
        
        # Update donation status
        donation.status = 'accepted'
        donation.save()
        
        # Create notification for receiver
        Notification.objects.create(
            user_email=donation_request.receiver_email,
            title='Request Accepted',
            message=f'Your request for {donation.food_item} has been accepted!'
        )
        
        return JsonResponse({
            'success': True,
            'message': 'Request accepted successfully'
        })
    except (Request.DoesNotExist, Donation.DoesNotExist):
        return JsonResponse({'success': False, 'message': 'Request or donation not found'}, status=404)
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def reject_request(request):
    """Reject a donation request"""
    try:
        data = json.loads(request.body)
        donation_id = data.get('donation_id')
        request_id = data.get('request_id')
        
        # Get the request
        donation_request = Request.objects.get(id=request_id)
        donation = Donation.objects.get(id=donation_id)
        
        # Update request status
        donation_request.status = 'rejected'
        donation_request.save()
        
        # Update donation status back to available
        donation.status = 'available'
        donation.save()
        
        # Create notification for receiver
        Notification.objects.create(
            user_email=donation_request.receiver_email,
            title='Request Rejected',
            message=f'Your request for {donation.food_item} was not accepted.'
        )
        
        return JsonResponse({
            'success': True,
            'message': 'Request rejected'
        })
    except (Request.DoesNotExist, Donation.DoesNotExist):
        return JsonResponse({'success': False, 'message': 'Request or donation not found'}, status=404)
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def cancel_donation(request):
    """Cancel a donation"""
    try:
        data = json.loads(request.body)
        donation_id = data.get('donation_id')
        
        donation = Donation.objects.get(id=donation_id)
        donation.status = 'cancelled'
        donation.save()
        
        return JsonResponse({
            'success': True,
            'message': 'Donation cancelled successfully'
        })
    except Donation.DoesNotExist:
        return JsonResponse({'success': False, 'message': 'Donation not found'}, status=404)
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def save_receiver_info(request):
    """Save or update receiver information"""
    try:
        data = json.loads(request.body)
        user_email = data.get('user_email')
        
        receiver_info, created = ReceiverInfo.objects.update_or_create(
            user_email=user_email,
            defaults={
                'name': data.get('name'),
                'email': data.get('email'),
                'contact': data.get('contact'),
                'location': data.get('location'),
                'amount': data.get('amount'),
                'delivery_option': data.get('delivery_option', '')
            }
        )
        
        return JsonResponse({
            'success': True,
            'message': 'Receiver information saved successfully'
        })
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@require_http_methods(["GET"])
def get_receiver_info(request):
    """Get receiver information"""
    try:
        user_email = request.GET.get('email')
        
        try:
            receiver_info = ReceiverInfo.objects.get(user_email=user_email)
            return JsonResponse({
                'success': True,
                'info': {
                    'name': receiver_info.name,
                    'email': receiver_info.email,
                    'contact': receiver_info.contact,
                    'location': receiver_info.location,
                    'amount': receiver_info.amount,
                    'delivery_option': receiver_info.delivery_option
                }
            })
        except ReceiverInfo.DoesNotExist:
            return JsonResponse({
                'success': True,
                'info': None
            })
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@require_http_methods(["GET"])
def list_requests(request):
    """List requests for a user"""
    try:
        email = request.GET.get('email')
        request_type = request.GET.get('type', 'receiver')  # 'receiver' or 'donor'
        
        if request_type == 'receiver':
            requests = Request.objects.filter(receiver_email=email)
        else:
            # Get requests for donations made by this donor
            donation_ids = Donation.objects.filter(donor_email=email).values_list('id', flat=True)
            requests = Request.objects.filter(donation_id__in=donation_ids)
        
        requests_list = []
        for req in requests:
            requests_list.append({
                'id': req.id,
                'donation_id': req.donation.id,
                'food_item': req.food_item,
                'quantity': req.quantity,
                'location': req.location,
                'donor_name': req.donor_name,
                'receiver_email': req.receiver_email,
                'receiver_name': req.receiver_name,
                'status': req.status,
                'created_at': req.created_at.isoformat()
            })
        
        return JsonResponse({
            'success': True,
            'requests': requests_list
        })
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def submit_review(request):
    """Submit a review for a donation"""
    try:
        data = json.loads(request.body)
        
        review = Review.objects.create(
            donation_id=data.get('donation_id'),
            reviewer_email=data.get('reviewer_email'),
            reviewer_name=data.get('reviewer_name'),
            donor_email=data.get('donor_email'),
            rating=data.get('rating'),
            comment=data.get('comment')
        )
        
        return JsonResponse({
            'success': True,
            'message': 'Review submitted successfully',
            'review': {
                'id': review.id,
                'rating': review.rating
            }
        })
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@require_http_methods(["GET"])
def list_reviews(request):
    """List reviews"""
    try:
        donor_email = request.GET.get('donor_email')
        
        if donor_email:
            reviews = Review.objects.filter(donor_email=donor_email)
        else:
            reviews = Review.objects.all()
        
        reviews_list = []
        for review in reviews:
            reviews_list.append({
                'id': review.id,
                'reviewer_name': review.reviewer_name,
                'reviewer_email': review.reviewer_email,
                'rating': review.rating,
                'comment': review.comment,
                'created_at': review.created_at.isoformat()
            })
        
        return JsonResponse({
            'success': True,
            'reviews': reviews_list
        })
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@require_http_methods(["GET"])
def list_notifications(request):
    """List notifications for a user"""
    try:
        email = request.GET.get('email')
        
        notifications = Notification.objects.filter(user_email=email)
        
        notifications_list = []
        for notif in notifications:
            notifications_list.append({
                'id': notif.id,
                'title': notif.title,
                'message': notif.message,
                'is_read': notif.is_read,
                'created_at': notif.created_at.isoformat()
            })
        
        return JsonResponse({
            'success': True,
            'notifications': notifications_list
        })
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def mark_notification_read(request):
    """Mark notification as read"""
    try:
        data = json.loads(request.body)
        notification_id = data.get('notification_id')
        
        notification = Notification.objects.get(id=notification_id)
        notification.is_read = True
        notification.save()
        
        return JsonResponse({
            'success': True,
            'message': 'Notification marked as read'
        })
    except Notification.DoesNotExist:
        return JsonResponse({'success': False, 'message': 'Notification not found'}, status=404)
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def clear_notifications(request):
    """Clear all notifications for a user"""
    try:
        data = json.loads(request.body)
        email = data.get('email')
        
        Notification.objects.filter(user_email=email).delete()
        
        return JsonResponse({
            'success': True,
            'message': 'All notifications cleared'
        })
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)


@require_http_methods(["GET"])
def admin_stats(request):
    """Get admin dashboard statistics"""
    try:
        total_donations = Donation.objects.count()
        total_accepted = Donation.objects.filter(status='accepted').count()
        total_available = Donation.objects.filter(status='available').count()
        total_users = User.objects.count()
        total_requests = Request.objects.count()
        
        # Calculate total food reduced (sum of quantities)
        total_food_reduced = sum(d.quantity for d in Donation.objects.all())
        
        return JsonResponse({
            'success': True,
            'stats': {
                'total_donated': total_donations,
                'total_received': total_accepted,
                'active_requests': total_available,
                'food_reduced': total_food_reduced,
                'total_donors': total_users,
                'total_receivers': total_requests
            }
        })
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)
