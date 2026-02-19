# 🔐 ADMIN ACCESS GUIDE

## ✅ Superuser Already Created!

A Django superuser (admin) has been created for you.

---

## 🎯 Admin Login Credentials

```
Username: admin
Email: admin@foodloop.com
Password: admin123
```

---

## 🌐 Access Django Admin Panel

**URL:** http://127.0.0.1:8000/admin

### Steps:
1. Make sure server is running: `python manage.py runserver`
2. Open browser and go to: http://127.0.0.1:8000/admin
3. Enter credentials:
   - Username: `admin`
   - Password: `admin123`
4. Click "Log in"

---

## 📊 What You Can Do in Admin Panel

### 1. **Users Management**
- View all registered users
- Add/Edit/Delete users
- See user details (name, email, phone)

### 2. **Donations Management**
- View all food donations
- Filter by status (available, requested, accepted, rejected)
- See donor information
- Check food details, quantities, locations
- View expiry times

### 3. **Requests Management**
- View all pickup requests
- See receiver information
- Check request status
- Link between donations and requests

### 4. **Receiver Info**
- View receiver profiles
- See contact information
- Check delivery preferences

### 5. **Reviews Management**
- View all feedback and ratings
- See reviewer comments
- Check ratings (1-5 stars)

### 6. **Notifications**
- View all system notifications
- Check read/unread status
- See notification history

---

## 🔄 Create Additional Superusers

If you want to create more admin users:

```bash
python manage.py createsuperuser
```

Follow the prompts to enter:
- Username
- Email
- Password

---

## 🛠️ Quick Admin Commands

### Check if superuser exists:
```bash
python setup_admin.py
```

### Access database shell:
```bash
python manage.py dbshell
```

### View all users:
```bash
python manage.py shell
>>> from django.contrib.auth.models import User
>>> User.objects.all()
```

---

## 📱 Admin Panel Features

### Dashboard
- Quick overview of all data
- Recent actions log
- User activity

### Filters & Search
- Filter donations by status, food type
- Search users by email, name
- Date range filters

### Bulk Actions
- Delete multiple items
- Export data
- Bulk status updates

---

## 🔒 Security Notes

⚠️ **IMPORTANT:** Change the default password in production!

To change admin password:
```bash
python manage.py changepassword admin
```

---

## 🎨 Admin Panel Customization

The admin panel is already configured with:
- ✅ Custom list displays
- ✅ Search fields
- ✅ Filters
- ✅ Ordering
- ✅ All FoodLoop models registered

See `foodloop_backend/foodapp/admin.py` for customization.

---

## 📞 Admin Access Summary

| Item | Value |
|------|-------|
| **URL** | http://127.0.0.1:8000/admin |
| **Username** | admin |
| **Password** | admin123 |
| **Email** | admin@foodloop.com |

---

## ✨ Quick Start

1. **Start Server:**
   ```bash
   python manage.py runserver
   ```

2. **Open Admin:**
   - Go to: http://127.0.0.1:8000/admin
   - Login with: admin / admin123

3. **Explore:**
   - Click on "Users" to see registered users
   - Click on "Donations" to see food donations
   - Click on "Requests" to see pickup requests

---

**Your Django admin panel is ready to use!** 🚀
