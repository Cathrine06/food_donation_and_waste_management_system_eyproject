# FoodLoop Django Backend - Setup Instructions

## Prerequisites
- Python 3.8+
- MySQL Server (Community Edition)
- pip (Python package manager)

## Step-by-Step Setup

### 1. Install MySQL Server
Download from: https://dev.mysql.com/downloads/mysql/
Set root password during installation (remember this!)

### 2. Create Database
Open MySQL Workbench or command line:
```sql
CREATE DATABASE foodloop_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Install Python Dependencies
```bash
cd foodloop_backend
pip install django
pip install mysqlclient
```

If mysqlclient fails on Windows:
```bash
pip install pymysql
```
Then add to `foodloop_backend/__init__.py`:
```python
import pymysql
pymysql.install_as_MySQLdb()
```

### 4. Update Database Password
Edit `foodloop_backend/settings.py`:
```python
DATABASES = {
    'default': {
        'PASSWORD': 'your_mysql_password',  # Change this
    }
}
```

### 5. Run Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### 6. Create Admin User (Optional)
```bash
python manage.py createsuperuser
```

### 7. Run Server
```bash
python manage.py runserver
```

Access at: http://127.0.0.1:8000

## API Endpoints

### Authentication
- POST /api/register/ - Register new user
- POST /api/login/ - Login user

### Donations
- POST /api/donations/create/ - Create donation
- GET /api/donations/list/ - List donations
- POST /api/donations/cancel/ - Cancel donation

### Requests
- POST /api/requests/create/ - Request donation
- GET /api/requests/list/ - List requests
- POST /api/requests/accept/ - Accept request
- POST /api/requests/reject/ - Reject request

### Receiver
- POST /api/receiver/save/ - Save receiver info
- GET /api/receiver/get/ - Get receiver info

### Reviews
- POST /api/reviews/submit/ - Submit review
- GET /api/reviews/list/ - List reviews

### Notifications
- GET /api/notifications/list/ - List notifications
- POST /api/notifications/mark-read/ - Mark as read
- POST /api/notifications/clear/ - Clear all

### Admin
- GET /api/admin/stats/ - Get statistics

## Troubleshooting

### MySQL Connection Error
- Check MySQL service is running
- Verify database name, username, password
- Ensure MySQL port 3306 is not blocked

### Static Files Not Loading
- Run: `python manage.py collectstatic`
- Check STATIC_URL and STATICFILES_DIRS in settings.py

### Migration Errors
- Delete migrations folder (except __init__.py)
- Drop and recreate database
- Run makemigrations and migrate again
