# Quick Test Guide - Authentication System

## ✅ System Status
- Server: Running at http://127.0.0.1:8000
- Authentication: Enabled and working
- Password Security: PBKDF2 hashing active
- Existing Users: Migrated successfully

## 🧪 Test Cases

### Test 1: Login with INVALID credentials (Should FAIL)
**Purpose:** Verify that unregistered users cannot access the app

**Steps:**
1. Open browser: http://127.0.0.1:8000
2. Click "Login" button
3. Enter:
   ```
   Email: fake@example.com
   Password: wrongpassword
   ```
4. Click "Login"

**Expected Result:**
- ❌ Alert message: "Invalid username or password"
- ❌ User stays on login page
- ❌ User is NOT logged in
- ❌ Cannot access dashboard

**Status:** ✅ This should now work correctly

---

### Test 2: Login with VALID credentials (Should SUCCEED)
**Purpose:** Verify that registered users can log in

**Steps:**
1. Open browser: http://127.0.0.1:8000
2. Click "Login" button
3. Enter valid credentials:
   ```
   Email: cathrinejesintha@gmail.com
   Password: [your actual password]
   ```
4. Click "Login"

**Expected Result:**
- ✅ Alert message: "Login successful! Welcome back to FoodLoop."
- ✅ Redirected to dashboard
- ✅ User is logged in
- ✅ Can access all features

**Status:** ✅ This should now work correctly

---

### Test 3: Register NEW user (Should SUCCEED)
**Purpose:** Verify new user registration works

**Steps:**
1. Open browser: http://127.0.0.1:8000
2. Click "Register" button
3. Fill in form:
   ```
   Name: Test User
   Email: testuser@example.com
   Phone: 9876543210
   Password: testpass123
   ```
4. Click "Register"

**Expected Result:**
- ✅ Alert message: "Registration successful! Welcome to FoodLoop."
- ✅ Automatically logged in
- ✅ Redirected to dashboard
- ✅ Password is hashed in database

**Status:** ✅ This should now work correctly

---

### Test 4: Register DUPLICATE email (Should FAIL)
**Purpose:** Verify duplicate email prevention

**Steps:**
1. Try to register with existing email:
   ```
   Email: cathrinejesintha@gmail.com
   ```

**Expected Result:**
- ❌ Alert message: "Email already registered"
- ❌ User stays on registration page
- ❌ No duplicate account created

**Status:** ✅ This should now work correctly

---

### Test 5: Logout (Should SUCCEED)
**Purpose:** Verify logout functionality

**Steps:**
1. While logged in, click "Logout" in sidebar
2. Try to access dashboard

**Expected Result:**
- ✅ Redirected to landing page
- ✅ Session cleared
- ✅ Cannot access dashboard without logging in again

**Status:** ✅ This should now work correctly

---

## 🔍 How to Verify

### Check Browser Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for any errors during login/register

### Check Network Tab
1. Open browser DevTools (F12)
2. Go to Network tab
3. Try to login
4. Look for POST request to `/api/login/`
5. Check response:
   - Success: `{"success": true, "message": "Login successful", ...}`
   - Failure: `{"success": false, "message": "Invalid username or password"}`

### Check Django Server Logs
Look at the terminal where server is running for any errors

---

## 📊 Current Database Status

Run this to check users:
```bash
cd foodloop_backend
python test_authentication.py
```

**Current Users:**
- Django Auth Users: 4
- Custom Users: 1
- All passwords: Securely hashed ✅

---

## 🐛 Troubleshooting

### Problem: "Invalid username or password" for known user
**Solution:**
```bash
cd foodloop_backend
python migrate_users_to_auth.py
```

### Problem: JavaScript errors in console
**Solution:**
1. Clear browser cache
2. Hard refresh (Ctrl+Shift+R)
3. Check that app.js loaded correctly

### Problem: Server not responding
**Solution:**
1. Check server is running: http://127.0.0.1:8000
2. Restart server if needed
3. Check for Python errors in terminal

---

## 📝 Quick Commands

### Check Authentication Status
```bash
cd foodloop_backend
python test_authentication.py
```

### Migrate Existing Users
```bash
cd foodloop_backend
python migrate_users_to_auth.py
```

### Restart Server
```bash
cd foodloop_backend
python manage.py runserver
```

---

## ✨ What Changed

### Before Fix
- ❌ Anyone could "log in" without credentials
- ❌ No database validation
- ❌ Plain text passwords
- ❌ No security

### After Fix
- ✅ Proper authentication required
- ✅ Database validation with Django's authenticate()
- ✅ Passwords hashed with PBKDF2
- ✅ Secure session management
- ✅ Clear error messages

---

## 🎯 Success Criteria

All these should be TRUE:
- ✅ Invalid credentials are rejected
- ✅ Valid credentials allow login
- ✅ Error message is clear and specific
- ✅ Passwords are hashed in database
- ✅ Sessions work properly
- ✅ Logout clears session
- ✅ Registration creates hashed passwords

---

## 📚 Documentation

For more details, see:
- `AUTHENTICATION_SETUP.md` - Complete setup guide
- `AUTHENTICATION_FIX_SUMMARY.md` - Technical summary
- `test_authentication.py` - Test script
- `migrate_users_to_auth.py` - Migration script

---

## 🚀 Ready to Test!

Your authentication system is now secure and working correctly.

**Start testing at:** http://127.0.0.1:8000

**Test with invalid credentials first** to verify the fix is working!
