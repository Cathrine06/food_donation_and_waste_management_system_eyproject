"""
Migration script to convert existing users to Django's authentication system
Run this script once to migrate existing users with plain text passwords
"""
import os
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'foodloop_backend.settings')
django.setup()

from django.contrib.auth.models import User as AuthUser
from foodapp.models import User

def migrate_users():
    """Migrate existing users to Django's auth system"""
    print("Starting user migration...")
    
    # Get all users from custom User model
    custom_users = User.objects.all()
    
    migrated_count = 0
    skipped_count = 0
    
    for custom_user in custom_users:
        # Check if auth user already exists
        if AuthUser.objects.filter(username=custom_user.email).exists():
            print(f"Skipping {custom_user.email} - already exists in auth system")
            skipped_count += 1
            continue
        
        try:
            # Create Django auth user
            # Note: If password is already 'hashed', set a default password
            if custom_user.password == 'hashed':
                # User was created with new system, skip
                print(f"Skipping {custom_user.email} - already migrated")
                skipped_count += 1
                continue
            
            # Create auth user with the plain text password
            # Django will automatically hash it
            auth_user = AuthUser.objects.create_user(
                username=custom_user.email,
                email=custom_user.email,
                password=custom_user.password,  # Django hashes this automatically
                first_name=custom_user.name
            )
            
            # Update custom user to mark as migrated
            custom_user.password = 'hashed'
            custom_user.save()
            
            print(f"Migrated user: {custom_user.email}")
            migrated_count += 1
            
        except Exception as e:
            print(f"Error migrating {custom_user.email}: {str(e)}")
    
    print(f"\nMigration complete!")
    print(f"Migrated: {migrated_count} users")
    print(f"Skipped: {skipped_count} users")
    print(f"\nIMPORTANT: Users can now log in with their original passwords.")
    print("The passwords are now securely hashed in Django's auth system.")

if __name__ == '__main__':
    migrate_users()
