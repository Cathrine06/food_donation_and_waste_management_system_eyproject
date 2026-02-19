import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'foodloop_backend.settings')
django.setup()

from django.db import connection

try:
    with connection.cursor() as cursor:
        cursor.execute("SHOW TABLES")
        tables = cursor.fetchall()
        
        print("✅ DATABASE CONNECTION SUCCESSFUL!")
        print(f"\n📊 Database: {connection.settings_dict['NAME']}")
        print(f"🔌 Host: {connection.settings_dict['HOST']}")
        print(f"👤 User: {connection.settings_dict['USER']}")
        print(f"\n📋 Tables in database ({len(tables)}):")
        print("-" * 50)
        for table in tables:
            print(f"  • {table[0]}")
        
        # Check FoodLoop specific tables
        foodloop_tables = [t[0] for t in tables if 'foodapp' in t[0] or t[0] in ['users', 'donations', 'requests', 'receiver_info', 'reviews', 'notifications']]
        print(f"\n🍽️  FoodLoop Tables ({len(foodloop_tables)}):")
        print("-" * 50)
        for table in foodloop_tables:
            print(f"  ✓ {table}")
            
except Exception as e:
    print(f"❌ DATABASE CONNECTION FAILED!")
    print(f"Error: {str(e)}")
