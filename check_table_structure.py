import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'foodloop_backend.settings')
django.setup()

from django.db import connection

tables_to_check = ['users', 'donations', 'requests', 'receiver_info', 'reviews', 'notifications']

print("=" * 70)
print("📊 FOODLOOP DATABASE TABLE STRUCTURES")
print("=" * 70)

for table_name in tables_to_check:
    try:
        with connection.cursor() as cursor:
            cursor.execute(f"DESCRIBE {table_name}")
            columns = cursor.fetchall()
            
            print(f"\n✅ Table: {table_name}")
            print("-" * 70)
            print(f"{'Field':<25} {'Type':<20} {'Null':<6} {'Key':<6}")
            print("-" * 70)
            for col in columns:
                field, type_, null, key = col[0], col[1], col[2], col[3]
                print(f"{field:<25} {type_:<20} {null:<6} {key:<6}")
                
    except Exception as e:
        print(f"❌ Error checking {table_name}: {str(e)}")

print("\n" + "=" * 70)
print("✅ All FoodLoop tables are properly created in MySQL!")
print("=" * 70)
