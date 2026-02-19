# Authentication System Setup Guide

## Overview
The FoodLoop authentication system has been upgraded to use Django's built-in authentication with secure password hashing.

## What Changed

### Backend Changes
1. **Secure Password Storage**: Passwords are now hashed using Django's PBKDF2 algorithm (industry standard)
2. **Proper Authentication**: Uses Django's `authenticate()` and `login()` methods
3. **Session Management**: Proper session-based authentication
4. **New Endpoints**:
   - `POST /api/login/` - Login with email and password
   - `POST /api/register/` - Register new user
   - `POST /api/logout/` - Logout user
   - `GET /api/check-auth/` - Check if user is authenticated

### Frontend Changes
1. **API Integration**: Login and register forms now call backend APIs
2. **Error Handling**: Displays proper error messages from backend
3. **Async Operations**: Uses modern async/await for API calls

## How It Works

### Registration Flow
1. User fills registration form (name, email, phone, password)
2. Frontend sends POST request to `/api/register/`
3. Backend:
   - Validates all fields are present
   - Checks if email already exists
   - Creates Django auth user with hashed password
   - Creates custom user record for additional fields
   - Automatically logs in the user
4. User is redirected to dashboard

### Login Flow
1. User enters email and password
2. Frontend sends POST request to `/api/login/`
3. Backend:
   - Uses `authenticate(username=email, password=password)`
   - If valid: logs in user with `login(request, user)`
   - If invalid: returns error "Invalid username or password"
4. On success: user is redirected to dashboard
5. On failure: error message is displayed

### Security Features
- ✅ Passwords are hashed using PBKDF2 with SHA256
- ✅ No plain text passwords stored in database
- ✅ Session-based authentication
- ✅ Proper authentication checks
- ✅ CSRF protection (can be enabled by removing @csrf_exempt)

## Migration Instructions

### For New Installations
No migration needed. The system is ready to use.

### For Existing Users (with plain text passwords)
Run the migration script to convert existing users:

```bash
cd foodloop_backend
python migrate_users_to_auth.py
```

This script will:
- Read all existing users from the database
- Create Django auth users with hashed passwords
- Preserve original passwords (users can still log in with same password)
- Mark migrated users in the database

## Testing the System

### Test Registration
1. Go to http://127.0.0.1:8000
2. Click "Register"
3. Fill in all fields:
   - Name: Test User
   - Email: test@example.com
   - Phone: 1234567890
   - Password: testpass123
4. Click "Register"
5. Should see "Registration successful!" and be logged in

### Test Login with Invalid Credentials
1. Go to login page
2. Enter:
   - Email: nonexistent@example.com
   - Password: wrongpassword
3. Click "Login"
4. Should see error: "Invalid username or password"
5. Should NOT be logged in

### Test Login with Valid Credentials
1. Go to login page
2. Enter credentials of registered user
3. Click "Login"
4. Should see "Login successful!" and be redirected to dashboard

### Test Logout
1. While logged in, click logout
2. Should be redirected to landing page
3. Session should be cleared

## API Endpoints Documentation

### POST /api/register/
Register a new user

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "password": "securepassword"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Registration successful",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Email already registered"
}
```

### POST /api/login/
Login user

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890"
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid username or password"
}
```

### POST /api/logout/
Logout user

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### GET /api/check-auth/
Check if user is authenticated

**Success Response (200) - Authenticated:**
```json
{
  "authenticated": true,
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890"
  }
}
```

**Success Response (200) - Not Authenticated:**
```json
{
  "authenticated": false
}
```

## Code Examples

### Backend View (views.py)
```python
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User as AuthUser

@csrf_exempt
@require_http_methods(["POST"])
def login_user(request):
    data = json.loads(request.body)
    email = data.get('email')
    password = data.get('password')
    
    # Authenticate using Django's method
    user = authenticate(request, username=email, password=password)
    
    if user is not None:
        # Valid credentials - log in user
        login(request, user)
        return JsonResponse({'success': True, 'message': 'Login successful'})
    else:
        # Invalid credentials
        return JsonResponse({'success': False, 'message': 'Invalid username or password'}, status=401)
```

### Frontend JavaScript (app.js)
```javascript
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const response = await fetch('/api/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    if (data.success) {
        alert('Login successful!');
        showDashboard();
    } else {
        alert(data.message); // Shows "Invalid username or password"
    }
});
```

## Troubleshooting

### Issue: "Invalid username or password" for existing users
**Solution**: Run the migration script to convert existing users:
```bash
python migrate_users_to_auth.py
```

### Issue: CSRF token errors
**Solution**: The current implementation uses `@csrf_exempt` for simplicity. For production, implement proper CSRF token handling.

### Issue: Users can't log in after migration
**Solution**: Check that:
1. Migration script ran successfully
2. Django auth users were created
3. Passwords were properly hashed

### Issue: Session not persisting
**Solution**: Check Django settings:
- `SESSION_ENGINE` is configured
- `SESSION_COOKIE_AGE` is set appropriately
- Browser cookies are enabled

## Security Best Practices

### Current Implementation
- ✅ Password hashing with PBKDF2
- ✅ Django's built-in authentication
- ✅ Session management
- ⚠️ CSRF protection disabled (for development)

### For Production
1. **Enable CSRF Protection**: Remove `@csrf_exempt` decorators
2. **Use HTTPS**: Always use HTTPS in production
3. **Set Secure Cookies**: Configure secure session cookies
4. **Rate Limiting**: Add rate limiting to login endpoint
5. **Password Requirements**: Enforce strong password policies
6. **Two-Factor Authentication**: Consider adding 2FA

## Next Steps

1. ✅ Test registration with new user
2. ✅ Test login with valid credentials
3. ✅ Test login with invalid credentials
4. ✅ Verify error messages are displayed
5. ✅ Test logout functionality
6. ⚠️ Run migration script if you have existing users
7. ⚠️ Enable CSRF protection for production

## Support

If you encounter any issues:
1. Check the console for JavaScript errors
2. Check Django logs for backend errors
3. Verify database connections
4. Ensure all migrations are applied
5. Test with a fresh user registration

## Summary

The authentication system now properly:
- ✅ Validates credentials against the database
- ✅ Uses secure password hashing
- ✅ Prevents unauthorized access
- ✅ Shows clear error messages
- ✅ Follows Django best practices
- ✅ Maintains user sessions properly

Users can no longer access the app without proper registration and authentication.
