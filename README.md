# FoodLoop Django Backend

Complete Django backend for the FoodLoop Food Waste Management System.

## Project Structure

```
foodloop_backend/
├── foodloop_backend/          # Main project directory
│   ├── __init__.py
│   ├── settings.py           # Project settings (MySQL config)
│   ├── urls.py               # Main URL configuration
│   ├── asgi.py
│   └── wsgi.py
├── foodapp/                   # Main application
│   ├── __init__.py
│   ├── admin.py              # Admin panel configuration
│   ├── apps.py
│   ├── models.py             # Database models
│   ├── views.py              # API views
│   ├── urls.py               # App URL configuration
│   └── migrations/           # Database migrations
├── templates/                 # HTML templates
│   └── index.html            # Main frontend page
├── static/                    # Static files
│   ├── styles.css            # CSS styles
│   ├── app.js                # JavaScript code
│   ├── donation.png          # Images
│   └── pic.jpg
├── manage.py                  # Django management script
└── README.md                  # This file
```

## Requirements

- Python 3.8+
- MySQL Server (Community Edition)
- MySQL Workbench (optional, for database management)

## Installation Steps

### 1. Install MySQL

Download and install MySQL Community Server from:
https://dev.mysql.com/downloads/mysql/

During installation, set a root password (remember this for later).

### 2. Create Database

Open MySQL Workbench or MySQL command line and create the database:

```sql
CREATE DATABASE foodloop_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Install Python Dependencies

```bash
cd foodloop_backend
pip install django
pip install mysqlclient
```

**Note:** If `mysqlclient` installation fails on Windows, you may need to:
- Install Visual C++ Build Tools
- Or use: `pip install pymysql` and add this to `__init__.py` in the project folder:
  ```python
  import pymysql
  pymysql.install_as_MySQLdb()
  ```

### 4. Configure Database Settings

Edit `foodloop_backend/settings.py` and update the database password:

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'foodloop_db',
        'USER': 'root',
        'PASSWORD': 'your_password',  # Change this to your MySQL root password
        'HOST': 'localhost',
        'PORT': '3306',
    }
}
```

### 5. Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 6. Create Superuser (Optional)

To access the Django admin panel:

```bash
python manage.py createsuperuser
```

Follow the prompts to create an admin account.

### 7. Run the Server

```bash
python manage.py runserver
```

The application will be available at: **http://127.0.0.1:8000**

## Database Models

### User
- Stores user registration information
- Fields: name, email, phone, pa