#!/usr/bin/env python
import os
import sys
import django

# Setup Django
sys.path.insert(0, os.path.dirname(__file__))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'foodloop_backend.settings')

# Use pymysql
import pymysql
pymysql.install_as_MySQLdb()
pymysql.version_info = (2, 2, 1, "final", 0)

django.setup()

from django.contrib.auth.models import User

try:
    # Check if admin user exists
    if User.objects.filter(username='admin').exists():
        print("⚠️  Admin user already exists!")
        print("\n" + "=" * 60)
        print("ADMIN LOGIN CREDENTIALS")
        print("=" * 60)
        print("Username: admin")
        print("Password: admin123")
        print("=" * 60)
        print("\nAccess Django Admin Panel at:")
        print("👉 http://127.0.0.1:8000/admin")
        print("=" * 60)
    else:
        # Create superuser
        admin = User.objects.create_superuser(
            username='admin',
            email='admin@foodloop.com',
            password='admin123',
            first_name='Admin',
            last_name='User'
        )
        print("✅ SUPERUSER CREATED SUCCESSFULLY!")
        print("\n" + "=" * 60)
        print("ADMIN LOGIN CREDENTIALS")
        print("=" * 60)
        print("Username: admin")
        print("Email: admin@foodloop.com")
        print("Password: admin123")
        print("=" * 60)
        print("\nAccess Django Admin Panel at:")
        print("👉 http://127.0.0.1:8000/admin")
        print("=" * 60)
        print("\n✨ You can now:")
        print("  • View all users")
        print("  • Manage donations")
        print("  • View requests")
        print("  • Check notifications")
        print("  • Manage reviews")
        print("=" * 60)
        
except Exception as e:
    print(f"❌ Error creating superuser: {str(e)}")
