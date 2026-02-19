"""
Test script to verify API endpoints are working
"""
import requests
import json

BASE_URL = 'http://127.0.0.1:8000'

def test_donations_api():
    """Test the donations API endpoint"""
    print("Testing Donations API...")
    
    try:
        # Test list all donations
        response = requests.get(f'{BASE_URL}/api/donations/list/')
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Success: {data.get('success')}")
            print(f"Number of donations: {len(data.get('donations', []))}")
            
            if data.get('donations'):
                print("\nFirst donation:")
                first_donation = data['donations'][0]
                print(f"- Food Item: {first_donation.get('food_item')}")
                print(f"- Donor: {first_donation.get('donor_name')}")
                print(f"- Location: {first_donation.get('location')}")
                print(f"- Status: {first_donation.get('status')}")
        else:
            print(f"Error: {response.text}")
            
    except Exception as e:
        print(f"Error testing API: {str(e)}")

def test_available_donations():
    """Test available donations endpoint"""
    print("\nTesting Available Donations...")
    
    try:
        response = requests.get(f'{BASE_URL}/api/donations/list/?status=available')
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            available_donations = data.get('donations', [])
            print(f"Available donations: {len(available_donations)}")
            
            for donation in available_donations:
                print(f"- {donation.get('food_item')} by {donation.get('donor_name')} in {donation.get('location')}")
        else:
            print(f"Error: {response.text}")
            
    except Exception as e:
        print(f"Error: {str(e)}")

if __name__ == '__main__':
    print("=" * 50)
    print("API TESTING")
    print("=" * 50)
    
    test_donations_api()
    test_available_donations()
    
    print("\n" + "=" * 50)
    print("API TEST COMPLETE")
    print("=" * 50)