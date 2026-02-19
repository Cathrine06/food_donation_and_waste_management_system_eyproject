import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'foodloop_backend.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()

# Check if superuser already exists
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser(
        username='admin',
        email='admin@foodloop.com',
        password='admin123'
    )
    print("✅ Superuser created successfully!")
    print("=" * 50)
    print("Username: admin")
    print("Email: admin@foodloop.com")
    print("Password: admin123")
    print("=" * 50)
    print("\nYou can now login to Django admin at:")
    print("http://127.0.0.1:8000/admin")
else:
    print("⚠️  Superuser 'admin' already exists!")
    print("=" * 50)
    print("Username: admin")
    print("Password: admin123")
    print("=" * 50)
    print("\nLogin at: http://127.0.0.1:8000/admin")
