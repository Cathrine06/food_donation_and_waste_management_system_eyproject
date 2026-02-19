// Storage keys
const STORAGE = {
    user: 'foodloop_user',
    donations: 'foodloop_donations',
    receiverInfo: 'foodloop_receiver_info',
    requests: 'foodloop_requests',
    notifications: 'foodloop_notifications',
    reviews: 'foodloop_reviews'
};

// Sample data
let donations = JSON.parse(localStorage.getItem(STORAGE.donations)) || [];
let currentUser = JSON.parse(localStorage.getItem(STORAGE.user)) || null;
let receiverInfo = JSON.parse(localStorage.getItem(STORAGE.receiverInfo)) || {};
let requests = JSON.parse(localStorage.getItem(STORAGE.requests)) || [];
let notifications = JSON.parse(localStorage.getItem(STORAGE.notifications)) || [];
let reviews = JSON.parse(localStorage.getItem(STORAGE.reviews)) || [];

// Page Navigation
function showLanding() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('landingPage').classList.add('active');
}

function showLogin() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('loginPage').classList.add('active');
}

function showRegister() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('registerPage').classList.add('active');
}

function showDashboard() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('dashboardPage').classList.add('active');
    loadDashboard();
}

// Section Navigation
function showSection(section) {
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    
    const sectionMap = {
        'dashboard': 'dashboardSection',
        'donate': 'donateSection',
        'receive': 'receiveSection',
        'feedback': 'feedbackSection',
        'activity': 'activitySection',
        'profile': 'profileSection'
    };
    
    document.getElementById(sectionMap[section]).classList.add('active');
    event.target.classList.add('active');
    
    // Show/hide dashboard icons bar based on section
    const dashboardIconsBar = document.getElementById('dashboardIconsBar');
    if (section === 'dashboard') {
        dashboardIconsBar.style.display = 'flex';
    } else {
        dashboardIconsBar.style.display = 'none';
    }
    
    if (section === 'dashboard') loadDashboard();
    if (section === 'donate') loadMyDonations();
    if (section === 'receive') {
        loadAvailableDonations();
        loadReceiverInfo();
        loadReceivedDonations();
    }
    if (section === 'feedback') loadReviews();
    if (section === 'activity') {
        loadDonorActivity();
    }
    if (section === 'profile') loadProfile();
}

// Login
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        alert('Please fill all fields');
        return;
    }
    
    try {
        // Call backend API to authenticate
        const response = await fetch('/api/login/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Store user info
            currentUser = data.user;
            localStorage.setItem(STORAGE.user, JSON.stringify(currentUser));
            
            // Update profile menu with user info
            const profileMenuNameEl = document.getElementById('profileMenuName');
            const profileMenuEmailEl = document.getElementById('profileMenuEmail');
            if (profileMenuNameEl) profileMenuNameEl.textContent = currentUser.name;
            if (profileMenuEmailEl) profileMenuEmailEl.textContent = currentUser.email;
            
            alert('Login successful! Welcome back to FoodLoop.');
            showDashboard();
        } else {
            // Show error message from backend
            alert(data.message || 'Invalid username or password');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('An error occurred during login. Please try again.');
    }
});

// Register
document.getElementById('registerForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const phone = document.getElementById('regPhone').value;
    const password = document.getElementById('regPassword').value;
    
    if (!name || !email || !phone || !password) {
        alert('Please fill all fields');
        return;
    }
    
    try {
        // Call backend API to register
        const response = await fetch('/api/register/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, email, phone, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Store user info
            currentUser = data.user;
            localStorage.setItem(STORAGE.user, JSON.stringify(currentUser));
            
            // Update profile menu with user info
            const profileMenuNameEl = document.getElementById('profileMenuName');
            const profileMenuEmailEl = document.getElementById('profileMenuEmail');
            if (profileMenuNameEl) profileMenuNameEl.textContent = currentUser.name;
            if (profileMenuEmailEl) profileMenuEmailEl.textContent = currentUser.email;
            
            alert('Registration successful! Welcome to FoodLoop.');
            showDashboard();
        } else {
            // Show error message from backend
            alert(data.message || 'Registration failed. Please try again.');
        }
    } catch (error) {
        console.error('Registration error:', error);
        alert('An error occurred during registration. Please try again.');
    }
});

// Donate Form
document.getElementById('donateForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const donorName = document.getElementById('donorName').value;
    const donorEmail = document.getElementById('donorEmail').value;
    const donorContact = document.getElementById('donorContact').value;
    const foodItem = document.getElementById('foodItem').value;
    
    const donationData = {
        donor_name: donorName,
        donor_email: donorEmail,
        food_item: foodItem,
        quantity: document.getElementById('quantity').value,
        meal_prepared_time: document.getElementById('mealPreparedTime').value,
        location: document.getElementById('location').value,
        pickup_time: document.getElementById('pickupTime').value,
        expiry_time: document.getElementById('expiryTime').value,
        contact_number: donorContact,
        donating_food: foodItem,
        food_type: document.getElementById('foodType').value,
        delivery_option: document.getElementById('deliveryOption').value
    };
    
    try {
        // Call backend API to save donation
        const response = await fetch('/api/donations/create/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(donationData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Also save to localStorage for frontend display
            const donation = {
                id: data.donation.id,
                foodItem: foodItem,
                quantity: donationData.quantity,
                mealPreparedTime: donationData.meal_prepared_time,
                location: donationData.location,
                pickupTime: donationData.pickup_time,
                expiryTime: donationData.expiry_time,
                contactNumber: donorContact,
                donatingFood: foodItem,
                foodType: donationData.food_type,
                deliveryOption: donationData.delivery_option,
                donor: donorName,
                donorEmail: donorEmail,
                status: 'available',
                date: new Date().toISOString()
            };
            
            donations.push(donation);
            localStorage.setItem(STORAGE.donations, JSON.stringify(donations));
            
            alert('Donation submitted successfully!');
            this.reset();
            loadMyDonations();
            loadDashboard();
        } else {
            alert(data.message || 'Failed to submit donation. Please try again.');
        }
    } catch (error) {
        console.error('Donation error:', error);
        alert('An error occurred while submitting donation. Please try again.');
    }
});

// Load Dashboard
async function loadDashboard() {
    try {
        // Load data from backend API
        const response = await fetch('/api/donations/list/');
        const data = await response.json();
        
        if (data.success) {
            // Update donations array with backend data
            donations = data.donations.map(d => ({
                id: d.id,
                foodItem: d.food_item,
                quantity: d.quantity,
                mealPreparedTime: d.meal_prepared_time,
                location: d.location,
                pickupTime: d.pickup_time,
                expiryTime: d.expiry_time,
                contactNumber: d.contact_number,
                donatingFood: d.donating_food,
                foodType: d.food_type,
                deliveryOption: d.delivery_option,
                donor: d.donor_name,
                donorEmail: d.donor_email,
                status: d.status,
                date: d.created_at
            }));
            
            // Save to localStorage for frontend compatibility
            localStorage.setItem(STORAGE.donations, JSON.stringify(donations));
        }
    } catch (error) {
        console.error('Error loading donations:', error);
        // Fallback to localStorage if API fails
        donations = JSON.parse(localStorage.getItem(STORAGE.donations)) || [];
    }
    
    const userDonations = donations.filter(d => d.donorEmail === currentUser.email);
    const acceptedDonations = donations.filter(d => d.status === 'accepted');
    const rejectedDonations = donations.filter(d => d.status === 'rejected');
    
    document.getElementById('totalDonations').textContent = donations.length;
    document.getElementById('acceptedDonations').textContent = acceptedDonations.length;
    document.getElementById('rejectedDonations').textContent = rejectedDonations.length;
    
    // Recent donations
    const recentDiv = document.getElementById('recentDonations');
    if (donations.length === 0) {
        recentDiv.innerHTML = '<p class="no-data">No donations yet</p>';
    } else {
        const recent = donations.slice(-5).reverse();
        let html = '<table><thead><tr><th>Food Item</th><th>Quantity</th><th>Location</th><th>Status</th></tr></thead><tbody>';
        recent.forEach(d => {
            const statusColor = d.status === 'accepted' ? 'green' : d.status === 'rejected' ? 'red' : 'orange';
            html += `<tr>
                <td>${d.foodItem}</td>
                <td>${d.quantity} servings</td>
                <td>${d.location}</td>
                <td><span style="color: ${statusColor}">${d.status}</span></td>
            </tr>`;
        });
        html += '</tbody></table>';
        recentDiv.innerHTML = html;
    }
}

// Load My Donations
// Load My Donations
async function loadMyDonations() {
    try {
        // Load user's donations from backend
        const response = await fetch(`/api/donations/list/?email=${currentUser.email}`);
        const data = await response.json();
        
        if (data.success) {
            // Update donations array with user's donations
            const userDonations = data.donations.map(d => ({
                id: d.id,
                foodItem: d.food_item,
                quantity: d.quantity,
                mealPreparedTime: d.meal_prepared_time,
                location: d.location,
                pickupTime: d.pickup_time,
                expiryTime: d.expiry_time,
                contactNumber: d.contact_number,
                donatingFood: d.donating_food,
                foodType: d.food_type,
                deliveryOption: d.delivery_option,
                donor: d.donor_name,
                donorEmail: d.donor_email,
                status: d.status,
                date: d.created_at
            }));
            
            const div = document.getElementById('myDonations');
            
            if (userDonations.length === 0) {
                div.innerHTML = '<p class="no-data">No donations yet</p>';
            } else {
                let html = '<table><thead><tr><th>Food Item</th><th>Quantity</th><th>Location</th><th>Expiry</th><th>Status</th><th>Actions</th></tr></thead><tbody>';
                userDonations.reverse().forEach(d => {
                    const statusColor = d.status === 'accepted' ? 'green' : d.status === 'rejected' ? 'red' : d.status === 'requested' ? 'orange' : 'blue';
                    const expiryDate = new Date(d.expiryTime).toLocaleString();
                    const isExpired = new Date(d.expiryTime) < new Date();
                    
                    let actions = '';
                    // Donors can only Edit or Cancel their own donations
                    // They cannot Accept/Reject - that's for receivers
                    if (d.status === 'available' && !isExpired) {
                        actions = `
                            <button class="btn-warning btn-small" onclick="editDonation(${d.id})">Edit</button>
                            <button class="btn-danger btn-small" onclick="cancelDonation(${d.id})">Cancel</button>
                        `;
                    } else if (d.status === 'requested') {
                        actions = '<span style="color: orange;">Pending receiver response</span>';
                    } else if (d.status === 'accepted') {
                        actions = '<span style="color: green;">Accepted by receiver</span>';
                    } else if (d.status === 'rejected') {
                        actions = '<span style="color: red;">Rejected by receiver</span>';
                    } else {
                        actions = '<span style="color: #999;">No actions</span>';
                    }
                    
                    html += `<tr>
                        <td>${d.foodItem}</td>
                        <td>${d.quantity} servings</td>
                        <td>${d.location}</td>
                        <td>${expiryDate}${isExpired ? ' <span style="color:red">(Expired)</span>' : ''}</td>
                        <td><span style="color: ${statusColor}">${d.status}</span></td>
                        <td>${actions}</td>
                    </tr>`;
                });
                html += '</tbody></table>';
                div.innerHTML = html;
            }
        }
    } catch (error) {
        console.error('Error loading my donations:', error);
        // Fallback to localStorage
        const myDonations = donations.filter(d => d.donorEmail === currentUser.email);
        const div = document.getElementById('myDonations');
        div.innerHTML = '<p class="no-data">Error loading donations. Please refresh the page.</p>';
    }
}

// Load Available Donations
// Load Available Donations
async function loadAvailableDonations() {
    try {
        // Load available donations from backend
        const response = await fetch('/api/donations/list/?status=available');
        const data = await response.json();
        
        if (data.success) {
            // Filter out current user's donations
            const available = data.donations.filter(d => d.donor_email !== currentUser.email).map(d => ({
                id: d.id,
                foodItem: d.food_item,
                quantity: d.quantity,
                mealPreparedTime: d.meal_prepared_time,
                location: d.location,
                pickupTime: d.pickup_time,
                expiryTime: d.expiry_time,
                contactNumber: d.contact_number,
                donatingFood: d.donating_food,
                foodType: d.food_type,
                deliveryOption: d.delivery_option,
                donor: d.donor_name,
                donorEmail: d.donor_email,
                status: d.status,
                date: d.created_at
            }));
            
            const div = document.getElementById('availableDonations');
            
            if (available.length === 0) {
                div.innerHTML = '<p class="no-data">No donations available</p>';
            } else {
                let html = '';
                available.forEach(d => {
                    html += `
                        <div class="donation-card">
                            <h4>${d.foodItem}</h4>
                            <p><i class="fas fa-utensils"></i> Quantity: ${d.quantity} servings</p>
                            <p><i class="fas fa-map-marker-alt"></i> Location: ${d.location}</p>
                            <p><i class="fas fa-clock"></i> Pickup: ${new Date(d.pickupTime).toLocaleString()}</p>
                            <p><i class="fas fa-phone"></i> Contact: ${d.contactNumber}</p>
                            <p><i class="fas fa-leaf"></i> Type: ${d.foodType}</p>
                            <p><i class="fas fa-truck"></i> Delivery: ${d.deliveryOption}</p>
                            <div style="display: flex; gap: 10px; margin-top: 15px;">
                                <button class="btn btn-success" onclick="acceptDonation(${d.id})">Accept</button>
                                <button class="btn btn-danger" onclick="rejectDonation(${d.id})">Reject</button>
                            </div>
                        </div>
                    `;
                });
                div.innerHTML = html;
            }
        }
    } catch (error) {
        console.error('Error loading available donations:', error);
        const div = document.getElementById('availableDonations');
        div.innerHTML = '<p class="no-data">Error loading donations. Please refresh the page.</p>';
    }
}

// Accept Donation (Receiver accepts the donation directly)
function acceptDonation(id) {
    const donation = donations.find(d => d.id === id);
    if (donation) {
        // Create a request record
        const request = {
            id: Date.now(),
            donationId: id,
            foodItem: donation.foodItem,
            quantity: donation.quantity,
            location: donation.location,
            donor: donation.donor,
            donorEmail: donation.donorEmail,
            receiverEmail: currentUser.email,
            status: 'accepted',
            date: new Date().toISOString()
        };
        
        requests.push(request);
        localStorage.setItem(STORAGE.requests, JSON.stringify(requests));
        
        // Update donation status
        donation.status = 'accepted';
        localStorage.setItem(STORAGE.donations, JSON.stringify(donations));
        
        // Create notification for donor
        const notification = {
            id: Date.now(),
            userEmail: donation.donorEmail,
            title: 'Donation Accepted!',
            message: `${currentUser.email} has accepted your donation: ${donation.foodItem}`,
            isRead: false,
            date: new Date().toISOString()
        };
        notifications.push(notification);
        localStorage.setItem(STORAGE.notifications, JSON.stringify(notifications));
        
        alert('Donation accepted successfully! The donor has been notified.');
        loadAvailableDonations();
        loadReceivedDonations();
    }
}

// Reject Donation (Receiver rejects the donation)
function rejectDonation(id) {
    const donation = donations.find(d => d.id === id);
    if (donation) {
        alert('Donation rejected. It will remain available for others.');
        loadAvailableDonations();
    }
}

// Search Donations
function searchDonations() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const foodTypeFilter = document.getElementById('filterFoodType').value;
    const deliveryFilter = document.getElementById('filterDelivery').value;
    const distanceFilter = document.getElementById('filterDistance').value;
    
    let available = donations.filter(d => {
        const isExpired = new Date(d.expiryTime) < new Date();
        return d.status === 'available' && 
               !isExpired &&
               d.donorEmail !== currentUser.email &&
               (d.foodItem.toLowerCase().includes(query) || d.location.toLowerCase().includes(query)) &&
               (!foodTypeFilter || d.foodType === foodTypeFilter) &&
               (!deliveryFilter || d.deliveryOption === deliveryFilter);
    });
    
    // Sort by distance (simplified - just alphabetical for now)
    if (distanceFilter === 'nearest') {
        available.sort((a, b) => a.location.localeCompare(b.location));
    } else if (distanceFilter === 'farthest') {
        available.sort((a, b) => b.location.localeCompare(a.location));
    }
    
    const div = document.getElementById('availableDonations');
    
    if (available.length === 0) {
        div.innerHTML = '<p class="no-data">No matching donations found</p>';
    } else {
        let html = '';
        available.forEach(d => {
            const foodTypeBadge = d.foodType === 'vegetarian' ? 
                '<span class="badge badge-green">Veg</span>' : 
                '<span class="badge badge-red">Non-Veg</span>';
            const deliveryBadge = d.deliveryOption === 'self-delivery' ? 
                '<span class="badge badge-green">Self Delivery</span>' : 
                '<span class="badge badge-green">Volunteer Pickup</span>';
            html += `
                <div class="donation-card">
                    <h4>${d.foodItem} ${foodTypeBadge}</h4>
                    <p><i class="fas fa-utensils"></i> Quantity: ${d.quantity} servings</p>
                    <p><i class="fas fa-map-marker-alt"></i> Location: ${d.location}</p>
                    <p><i class="fas fa-clock"></i> Pickup: ${new Date(d.pickupTime).toLocaleString()}</p>
                    <p><i class="fas fa-hourglass-end"></i> Expires: ${new Date(d.expiryTime).toLocaleString()}</p>
                    <p><i class="fas fa-phone"></i> Contact: ${d.contactNumber}</p>
                    <p><i class="fas fa-leaf"></i> Type: ${d.donatingFood}</p>
                    <p><i class="fas fa-truck"></i> ${deliveryBadge}</p>
                    <button class="btn btn-primary" onclick="requestDonation(${d.id})">Request Pickup</button>
                </div>
            `;
        });
        div.innerHTML = html;
    }
}

// Load Profile
function loadProfile() {
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profilePhone').textContent = currentUser.phone;
    
    const userDonations = donations.filter(d => d.donorEmail === currentUser.email);
    const div = document.getElementById('activityHistory');
    
    if (userDonations.length === 0) {
        div.innerHTML = '<p class="no-data">No activity yet</p>';
    } else {
        let html = '<table><thead><tr><th>Food Item</th><th>Quantity</th><th>Date</th><th>Status</th></tr></thead><tbody>';
        userDonations.reverse().forEach(d => {
            const statusColor = d.status === 'accepted' ? 'green' : d.status === 'rejected' ? 'red' : 'orange';
            html += `<tr>
                <td>${d.foodItem}</td>
                <td>${d.quantity} servings</td>
                <td>${new Date(d.date).toLocaleDateString()}</td>
                <td><span style="color: ${statusColor}">${d.status}</span></td>
            </tr>`;
        });
        html += '</tbody></table>';
        div.innerHTML = html;
    }
}

// Load Activity Report
function loadActivityReport() {
    loadDonorActivity();
}

// Load Donor Activity
function loadDonorActivity() {
    const userDonations = donations.filter(d => d.donorEmail === currentUser.email);
    const acceptedDonations = userDonations.filter(d => d.status === 'accepted');
    const rejectedDonations = userDonations.filter(d => d.status === 'rejected');
    const availableDonations = userDonations.filter(d => d.status === 'available');
    const totalMeals = userDonations.reduce((sum, d) => sum + parseInt(d.quantity), 0);
    
    document.getElementById('activityTotalDonations').textContent = userDonations.length;
    document.getElementById('activityAccepted').textContent = acceptedDonations.length;
    document.getElementById('activityRejected').textContent = rejectedDonations.length;
    document.getElementById('activityMeals').textContent = totalMeals;
    
    // Create charts
    createDonorChart(acceptedDonations.length, rejectedDonations.length, availableDonations.length);
    
    const vegCount = userDonations.filter(d => d.foodType === 'vegetarian').length;
    const nonVegCount = userDonations.filter(d => d.foodType === 'non-vegetarian').length;
    createFoodTypeChart(vegCount, nonVegCount);
    
    createDonorLineChart(userDonations);
    
    // Donation Timeline
    const timelineDiv = document.getElementById('donationTimeline');
    if (userDonations.length === 0) {
        timelineDiv.innerHTML = '<p class="no-data">No donations yet</p>';
    } else {
        let html = '<table><thead><tr><th>Date</th><th>Food Item</th><th>Quantity</th><th>Location</th><th>Type</th><th>Status</th></tr></thead><tbody>';
        userDonations.reverse().forEach(d => {
            const statusColor = d.status === 'accepted' ? 'green' : d.status === 'rejected' ? 'red' : 'orange';
            const foodTypeBadge = d.foodType === 'vegetarian' ? 'Veg' : 'Non-Veg';
            html += `<tr>
                <td>${new Date(d.date).toLocaleDateString()}</td>
                <td>${d.foodItem}</td>
                <td>${d.quantity} servings</td>
                <td>${d.location}</td>
                <td>${foodTypeBadge}</td>
                <td><span style="color: ${statusColor}">${d.status}</span></td>
            </tr>`;
        });
        html += '</tbody></table>';
        timelineDiv.innerHTML = html;
    }
}

// Load Receiver Activity
function loadReceiverActivity() {
    const userRequests = requests.filter(r => r.receiverEmail === currentUser.email);
    const acceptedRequests = userRequests.filter(r => r.status === 'accepted');
    const pendingRequests = userRequests.filter(r => r.status === 'requested');
    const totalMeals = userRequests.reduce((sum, r) => sum + parseInt(r.quantity || 0), 0);
    
    document.getElementById('receiverTotalRequests').textContent = userRequests.length;
    document.getElementById('receiverAccepted').textContent = acceptedRequests.length;
    document.getElementById('receiverPending').textContent = pendingRequests.length;
    document.getElementById('receiverMeals').textContent = totalMeals;
    
    // Create charts
    createReceiverChart(acceptedRequests.length, pendingRequests.length);
    createReceiverLineChart(userRequests);
    createReceiverDoughnutChart(userRequests);
    
    // Received Timeline
    const receivedDiv = document.getElementById('receivedTimeline');
    
    if (userRequests.length === 0) {
        receivedDiv.innerHTML = '<p class="no-data">No received donations yet</p>';
    } else {
        let html = '<table><thead><tr><th>Date</th><th>Food Item</th><th>Quantity</th><th>Location</th><th>Donor</th><th>Status</th></tr></thead><tbody>';
        userRequests.reverse().forEach(r => {
            const statusColor = r.status === 'accepted' ? 'green' : 'orange';
            html += `<tr>
                <td>${new Date(r.date).toLocaleDateString()}</td>
                <td>${r.foodItem}</td>
                <td>${r.quantity} servings</td>
                <td>${r.location}</td>
                <td>${r.donor}</td>
                <td><span style="color: ${statusColor}">${r.status}</span></td>
            </tr>`;
        });
        html += '</tbody></table>';
        receivedDiv.innerHTML = html;
    }
}

// Logout
async function logout() {
    try {
        // Call backend API to logout
        await fetch('/api/logout/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
    } catch (error) {
        console.error('Logout error:', error);
    }
    
    // Clear local storage and redirect
    localStorage.removeItem(STORAGE.user);
    currentUser = null;
    showLanding();
}

// Initialize
// Always show landing page on load
showLanding();

// If user is logged in, update their info but don't auto-show dashboard
if (currentUser) {
    const userNameEl = document.getElementById('userName');
    const profileMenuNameEl = document.getElementById('profileMenuName');
    const profileMenuEmailEl = document.getElementById('profileMenuEmail');
    
    if (userNameEl) userNameEl.textContent = currentUser.name;
    if (profileMenuNameEl) profileMenuNameEl.textContent = currentUser.name;
    if (profileMenuEmailEl) profileMenuEmailEl.textContent = currentUser.email;
    
    updateNotificationBadge();
    
    // Load data from backend when user is logged in
    loadDataFromBackend();
}

// Load theme settings on page load
const savedTheme = localStorage.getItem('foodloop_theme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
}

// Function to load all data from backend
async function loadDataFromBackend() {
    try {
        // Load all donations
        const donationsResponse = await fetch('/api/donations/list/');
        const donationsData = await donationsResponse.json();
        
        if (donationsData.success) {
            donations = donationsData.donations.map(d => ({
                id: d.id,
                foodItem: d.food_item,
                quantity: d.quantity,
                mealPreparedTime: d.meal_prepared_time,
                location: d.location,
                pickupTime: d.pickup_time,
                expiryTime: d.expiry_time,
                contactNumber: d.contact_number,
                donatingFood: d.donating_food,
                foodType: d.food_type,
                deliveryOption: d.delivery_option,
                donor: d.donor_name,
                donorEmail: d.donor_email,
                status: d.status,
                date: d.created_at
            }));
            
            // Save to localStorage for compatibility
            localStorage.setItem(STORAGE.donations, JSON.stringify(donations));
        }
    } catch (error) {
        console.error('Error loading data from backend:', error);
    }
}


// Toggle Password Visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = event.target;
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Toggle Profile Menu
function toggleProfileMenu() {
    const menu = document.getElementById('profileMenu');
    menu.classList.toggle('active');
}

// Close profile menu when clicking outside
document.addEventListener('click', function(event) {
    const profileDropdown = document.querySelector('.profile-dropdown');
    const profileMenu = document.getElementById('profileMenu');
    
    if (profileDropdown && !profileDropdown.contains(event.target)) {
        if (profileMenu) {
            profileMenu.classList.remove('active');
        }
    }
});

// Switch Activity Tab
function switchActivityTab(tab) {
    document.querySelectorAll('.activity-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.activity-content').forEach(c => c.classList.remove('active'));
    
    event.target.classList.add('active');
    
    if (tab === 'donor') {
        document.getElementById('donorActivity').classList.add('active');
        loadDonorActivity();
    } else {
        document.getElementById('receiverActivity').classList.add('active');
        loadReceiverActivity();
    }
}

// Save Receiver Info
function saveReceiverInfo() {
    const info = {
        name: document.getElementById('recvName').value,
        email: document.getElementById('recvEmail').value,
        contact: document.getElementById('recvContact').value,
        location: document.getElementById('recvLocation').value,
        amount: document.getElementById('recvAmount').value,
        deliveryOption: document.getElementById('recvDeliveryOption').value
    };
    
    receiverInfo[currentUser.email] = info;
    localStorage.setItem(STORAGE.receiverInfo, JSON.stringify(receiverInfo));
    alert('Receiver information saved successfully!');
}

// Load Receiver Info
function loadReceiverInfo() {
    const info = receiverInfo[currentUser.email];
    if (info) {
        document.getElementById('recvName').value = info.name || '';
        document.getElementById('recvEmail').value = info.email || '';
        document.getElementById('recvContact').value = info.contact || '';
        document.getElementById('recvLocation').value = info.location || '';
        document.getElementById('recvAmount').value = info.amount || '';
        document.getElementById('recvDeliveryOption').value = info.deliveryOption || '';
    }
}


// Chart instances
let donorChartInstance = null;
let donorBarChartInstance = null;
let donorLineChartInstance = null;
let foodTypeChartInstance = null;
let receiverChartInstance = null;
let receiverLineChartInstance = null;
let receiverDoughnutChartInstance = null;
let monthlyChartInstance = null;

// Create Donor Status Chart
function createDonorChart(accepted, rejected, available) {
    // Bar Chart
    const ctxBar = document.getElementById('donorBarChart');
    if (ctxBar) {
        if (donorBarChartInstance) {
            donorBarChartInstance.destroy();
        }
        
        donorBarChartInstance = new Chart(ctxBar, {
            type: 'bar',
            data: {
                labels: ['Accepted', 'Rejected', 'Available'],
                datasets: [{
                    label: 'Number of Donations',
                    data: [accepted, rejected, available],
                    backgroundColor: ['#22c55e', '#ef4444', '#f59e0b'],
                    borderWidth: 1,
                    borderColor: ['#16a34a', '#dc2626', '#d97706']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    title: {
                        display: true,
                        text: 'Donation Status Distribution',
                        font: {
                            size: 16
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }
}

// Create Food Type Chart
function createFoodTypeChart(veg, nonVeg) {
    const ctx = document.getElementById('foodTypePieChart');
    if (!ctx) return;
    
    if (foodTypeChartInstance) {
        foodTypeChartInstance.destroy();
    }
    
    foodTypeChartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Vegetarian', 'Non-Vegetarian'],
            datasets: [{
                data: [veg, nonVeg],
                backgroundColor: ['#22c55e', '#ef4444'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        font: {
                            size: 14
                        }
                    }
                },
                title: {
                    display: true,
                    text: 'Food Type Distribution',
                    font: {
                        size: 16
                    }
                }
            }
        }
    });
}

// Create Donor Line Chart (Monthly Donations)
function createDonorLineChart(userDonations) {
    const ctx = document.getElementById('donorLineChart');
    if (!ctx) return;
    
    if (donorLineChartInstance) {
        donorLineChartInstance.destroy();
    }
    
    // Get last 6 months data
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    const last6Months = [];
    const monthlyData = [];
    
    for (let i = 5; i >= 0; i--) {
        const monthIndex = (currentMonth - i + 12) % 12;
        last6Months.push(months[monthIndex]);
        
        const monthDonations = userDonations.filter(d => {
            const donationMonth = new Date(d.date).getMonth();
            return donationMonth === monthIndex;
        });
        
        monthlyData.push(monthDonations.length);
    }
    
    donorLineChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last6Months,
            datasets: [{
                label: 'Donations Made',
                data: monthlyData,
                borderColor: '#22c55e',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#22c55e'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom'
                },
                title: {
                    display: true,
                    text: 'Monthly Donation Trend (Last 6 Months)',
                    font: {
                        size: 16
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

// Create Receiver Status Chart
function createReceiverChart(accepted, pending) {
    const ctx = document.getElementById('receiverBarChart');
    if (!ctx) return;
    
    if (receiverChartInstance) {
        receiverChartInstance.destroy();
    }
    
    receiverChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Accepted', 'Pending'],
            datasets: [{
                label: 'Number of Requests',
                data: [accepted, pending],
                backgroundColor: ['#22c55e', '#f59e0b'],
                borderWidth: 1,
                borderColor: ['#16a34a', '#d97706']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: 'Request Status',
                    font: {
                        size: 16
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

// Create Receiver Line Chart
function createReceiverLineChart(requests) {
    const ctx = document.getElementById('receiverLineChart');
    if (!ctx) return;
    
    if (receiverLineChartInstance) {
        receiverLineChartInstance.destroy();
    }
    
    // Get last 6 months data
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    const last6Months = [];
    const monthlyData = [];
    
    for (let i = 5; i >= 0; i--) {
        const monthIndex = (currentMonth - i + 12) % 12;
        last6Months.push(months[monthIndex]);
        
        const monthRequests = requests.filter(r => {
            const reqMonth = new Date(r.date).getMonth();
            return reqMonth === monthIndex;
        });
        
        const totalMeals = monthRequests.reduce((sum, r) => sum + parseInt(r.quantity || 0), 0);
        monthlyData.push(totalMeals);
    }
    
    receiverLineChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last6Months,
            datasets: [{
                label: 'Meals Received',
                data: monthlyData,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#3b82f6'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom'
                },
                title: {
                    display: true,
                    text: 'Monthly Food Received (Last 6 Months)',
                    font: {
                        size: 16
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 10
                    }
                }
            }
        }
    });
}

// Create Receiver Doughnut Chart
function createReceiverDoughnutChart(requests) {
    const ctx = document.getElementById('receiverDoughnutChart');
    if (!ctx) return;
    
    if (receiverDoughnutChartInstance) {
        receiverDoughnutChartInstance.destroy();
    }
    
    // Get food type distribution from received donations
    const vegCount = requests.filter(r => {
        const donation = donations.find(d => d.id === r.donationId);
        return donation && donation.foodType === 'vegetarian';
    }).length;
    
    const nonVegCount = requests.filter(r => {
        const donation = donations.find(d => d.id === r.donationId);
        return donation && donation.foodType === 'non-vegetarian';
    }).length;
    
    receiverDoughnutChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Vegetarian', 'Non-Vegetarian'],
            datasets: [{
                data: [vegCount, nonVegCount],
                backgroundColor: ['#22c55e', '#ef4444'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        font: {
                            size: 14
                        }
                    }
                },
                title: {
                    display: true,
                    text: 'Food Type Received Distribution',
                    font: {
                        size: 16
                    }
                }
            }
        }
    });
}

// Create Monthly Chart
function createMonthlyChart(requests) {
    const ctx = document.getElementById('monthlyChart');
    if (!ctx) return;
    
    if (monthlyChartInstance) {
        monthlyChartInstance.destroy();
    }
    
    // Get last 6 months data
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    const last6Months = [];
    const monthlyData = [];
    
    for (let i = 5; i >= 0; i--) {
        const monthIndex = (currentMonth - i + 12) % 12;
        last6Months.push(months[monthIndex]);
        
        const monthRequests = requests.filter(r => {
            const reqMonth = new Date(r.date).getMonth();
            return reqMonth === monthIndex;
        });
        
        const totalMeals = monthRequests.reduce((sum, r) => sum + parseInt(r.quantity || 0), 0);
        monthlyData.push(totalMeals);
    }
    
    monthlyChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last6Months,
            datasets: [{
                label: 'Meals Received',
                data: monthlyData,
                borderColor: '#22c55e',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom'
                },
                title: {
                    display: true,
                    text: 'Monthly Food Received (Last 6 Months)',
                    font: {
                        size: 16
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 10
                    }
                }
            }
        }
    });
}


// Notification Functions
function addNotification(title, message, type = 'info') {
    const notification = {
        id: Date.now(),
        title: title,
        message: message,
        type: type,
        time: new Date().toISOString(),
        read: false
    };
    
    notifications.unshift(notification);
    localStorage.setItem(STORAGE.notifications, JSON.stringify(notifications));
    updateNotificationBadge();
    loadNotifications();
}

function toggleNotifications() {
    const panel = document.getElementById('notificationPanel');
    panel.classList.toggle('active');
    loadNotifications();
}

function loadNotifications() {
    const list = document.getElementById('notificationList');
    
    if (notifications.length === 0) {
        list.innerHTML = '<p class="no-data">No notifications</p>';
        return;
    }
    
    let html = '';
    notifications.forEach(n => {
        const timeAgo = getTimeAgo(new Date(n.time));
        html += `
            <div class="notification-item ${n.read ? '' : 'unread'}" onclick="markAsRead(${n.id})">
                <div class="notification-item-title">${n.title}</div>
                <div class="notification-item-text">${n.message}</div>
                <div class="notification-item-time">${timeAgo}</div>
            </div>
        `;
    });
    
    list.innerHTML = html;
}

function markAsRead(id) {
    const notification = notifications.find(n => n.id === id);
    if (notification) {
        notification.read = true;
        localStorage.setItem(STORAGE.notifications, JSON.stringify(notifications));
        updateNotificationBadge();
        loadNotifications();
    }
}

function clearNotifications() {
    notifications = [];
    localStorage.setItem(STORAGE.notifications, JSON.stringify(notifications));
    updateNotificationBadge();
    loadNotifications();
}

function updateNotificationBadge() {
    const unreadCount = notifications.filter(n => !n.read).length;
    const badge = document.getElementById('notificationBadge');
    if (badge) {
        badge.textContent = unreadCount;
        badge.style.display = unreadCount > 0 ? 'flex' : 'none';
    }
}

function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return Math.floor(seconds / 60) + ' minutes ago';
    if (seconds < 86400) return Math.floor(seconds / 3600) + ' hours ago';
    return Math.floor(seconds / 86400) + ' days ago';
}

// Cancel Donation
function cancelDonation(id) {
    if (!confirm('Are you sure you want to cancel this donation?')) return;
    
    const index = donations.findIndex(d => d.id === id);
    if (index !== -1) {
        donations.splice(index, 1);
        localStorage.setItem(STORAGE.donations, JSON.stringify(donations));
        alert('Donation cancelled successfully!');
        loadMyDonations();
        loadDashboard();
    }
}

// Edit Donation
function editDonation(id) {
    const donation = donations.find(d => d.id === id);
    if (!donation) return;
    
    document.getElementById('foodItem').value = donation.foodItem;
    document.getElementById('quantity').value = donation.quantity;
    document.getElementById('mealPreparedTime').value = donation.mealPreparedTime;
    document.getElementById('location').value = donation.location;
    document.getElementById('pickupTime').value = donation.pickupTime;
    document.getElementById('expiryTime').value = donation.expiryTime;
    document.getElementById('contactNumber').value = donation.contactNumber;
    document.getElementById('donatingFood').value = donation.donatingFood;
    document.getElementById('foodType').value = donation.foodType;
    document.getElementById('deliveryOption').value = donation.deliveryOption;
    
    // Remove old donation
    const index = donations.findIndex(d => d.id === id);
    if (index !== -1) {
        donations.splice(index, 1);
        localStorage.setItem(STORAGE.donations, JSON.stringify(donations));
    }
    
    alert('Edit the details and submit the form again');
    window.scrollTo(0, 0);
}

// Accept/Reject Donation Request
function acceptRequest(donationId, requestId) {
    const donation = donations.find(d => d.id === donationId);
    const request = requests.find(r => r.id === requestId);
    
    if (donation && request) {
        donation.status = 'accepted';
        request.status = 'accepted';
        
        localStorage.setItem(STORAGE.donations, JSON.stringify(donations));
        localStorage.setItem(STORAGE.requests, JSON.stringify(requests));
        
        // Send notification to receiver
        addNotification(
            'Donation Accepted!',
            `Your request for ${donation.foodItem} has been accepted by the donor.`,
            'success'
        );
        
        alert('Request accepted! The receiver will be notified.');
        loadMyDonations();
    }
}

function rejectRequest(donationId, requestId) {
    const donation = donations.find(d => d.id === donationId);
    const request = requests.find(r => r.id === requestId);
    
    if (donation && request) {
        donation.status = 'rejected';
        request.status = 'rejected';
        
        localStorage.setItem(STORAGE.donations, JSON.stringify(donations));
        localStorage.setItem(STORAGE.requests, JSON.stringify(requests));
        
        alert('Request rejected.');
        loadMyDonations();
    }
}


// Feedback & Review Functions
let selectedRating = 0;

function setRating(rating) {
    selectedRating = rating;
    document.getElementById('feedbackRating').value = rating;
    
    const stars = document.querySelectorAll('.star-rating i');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.remove('far');
            star.classList.add('fas', 'active');
        } else {
            star.classList.remove('fas', 'active');
            star.classList.add('far');
        }
    });
}

function openFeedbackModal(donationId, donorEmail) {
    document.getElementById('feedbackDonationId').value = donationId;
    document.getElementById('feedbackDonorEmail').value = donorEmail;
    document.getElementById('feedbackModal').classList.add('active');
    selectedRating = 0;
    document.getElementById('feedbackForm').reset();
    
    // Reset stars
    const stars = document.querySelectorAll('.star-rating i');
    stars.forEach(star => {
        star.classList.remove('fas', 'active');
        star.classList.add('far');
    });
}

function closeFeedbackModal() {
    document.getElementById('feedbackModal').classList.remove('active');
}

// Feedback Form Submit
document.getElementById('feedbackForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const rating = parseInt(document.getElementById('feedbackRating').value);
    if (!rating) {
        alert('Please select a rating');
        return;
    }
    
    const review = {
        id: Date.now(),
        donationId: parseInt(document.getElementById('feedbackDonationId').value),
        donorEmail: document.getElementById('feedbackDonorEmail').value,
        reviewerEmail: currentUser.email,
        reviewerName: currentUser.name,
        rating: rating,
        comment: document.getElementById('feedbackComment').value,
        date: new Date().toISOString()
    };
    
    reviews.push(review);
    localStorage.setItem(STORAGE.reviews, JSON.stringify(reviews));
    
    // Send notification to donor
    addNotification(
        'New Review Received!',
        `${currentUser.name} left a ${rating}-star review for your donation.`,
        'success'
    );
    
    alert('Thank you for your feedback!');
    closeFeedbackModal();
    loadDashboard();
    loadReceivedDonations();
});

// Load Reviews
function loadReviews() {
    const userReviews = reviews.filter(r => r.donorEmail === currentUser.email);
    
    if (userReviews.length === 0) {
        document.getElementById('reviewsList').innerHTML = '<p class="no-data">No reviews yet</p>';
        document.getElementById('avgRating').textContent = '0.0';
        document.getElementById('ratingCount').textContent = '0 reviews';
        return;
    }
    
    // Calculate average rating
    const avgRating = (userReviews.reduce((sum, r) => sum + r.rating, 0) / userReviews.length).toFixed(1);
    document.getElementById('avgRating').textContent = avgRating;
    document.getElementById('ratingCount').textContent = `${userReviews.length} review${userReviews.length > 1 ? 's' : ''}`;
    
    // Update star display
    const avgStars = document.getElementById('avgStars');
    const fullStars = Math.floor(avgRating);
    avgStars.innerHTML = '';
    for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
            avgStars.innerHTML += '<i class="fas fa-star"></i>';
        } else {
            avgStars.innerHTML += '<i class="far fa-star"></i>';
        }
    }
    
    // Calculate rating distribution
    const ratingCounts = [0, 0, 0, 0, 0];
    userReviews.forEach(r => ratingCounts[r.rating - 1]++);
    
    for (let i = 0; i < 5; i++) {
        const percentage = (ratingCounts[i] / userReviews.length) * 100;
        document.getElementById(`rating${i + 1}`).style.width = percentage + '%';
        document.getElementById(`count${i + 1}`).textContent = ratingCounts[i];
    }
    
    // Display reviews
    let html = '';
    userReviews.reverse().forEach(r => {
        const stars = '<i class="fas fa-star"></i>'.repeat(r.rating) + '<i class="far fa-star"></i>'.repeat(5 - r.rating);
        const timeAgo = getTimeAgo(new Date(r.date));
        html += `
            <div class="review-item">
                <div class="review-header">
                    <div>
                        <div class="review-author">${r.reviewerName}</div>
                        <div class="review-stars">${stars}</div>
                    </div>
                    <div class="review-date">${timeAgo}</div>
                </div>
                <div class="review-text">${r.comment}</div>
            </div>
        `;
    });
    
    document.getElementById('reviewsList').innerHTML = html;
}

// Load Received Donations for Receiver
function loadReceivedDonations() {
    const userRequests = requests.filter(r => r.receiverEmail === currentUser.email && r.status === 'accepted');
    const div = document.getElementById('myReceivedDonations');
    
    if (userRequests.length === 0) {
        div.innerHTML = '<p class="no-data">No received donations yet</p>';
    } else {
        let html = '<table><thead><tr><th>Food Item</th><th>Quantity</th><th>Donor</th><th>Date</th><th>Action</th></tr></thead><tbody>';
        userRequests.reverse().forEach(r => {
            const hasReview = reviews.some(rev => rev.donationId === r.donationId && rev.reviewerEmail === currentUser.email);
            const action = hasReview ? 
                '<span style="color: #22c55e;">Reviewed</span>' : 
                `<button class="btn-primary btn-small" onclick="openFeedbackModal(${r.donationId}, '${r.donorEmail}')">Leave Review</button>`;
            
            html += `<tr>
                <td>${r.foodItem}</td>
                <td>${r.quantity} servings</td>
                <td>${r.donor}</td>
                <td>${new Date(r.date).toLocaleDateString()}</td>
                <td>${action}</td>
            </tr>`;
        });
        html += '</tbody></table>';
        div.innerHTML = html;
    }
}


// Admin credentials (in production, this should be in a secure backend)
const ADMIN_CREDENTIALS = {
    email: 'admin@foodloop.com',
    password: 'admin123'
};

let isAdmin = false;
let adminChartInstance = null;

// Show Admin Login
function showAdminLogin() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('adminLoginPage').classList.add('active');
}

// Admin Login
document.getElementById('adminLoginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;
    
    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
        isAdmin = true;
        showAdminDashboard();
    } else {
        alert('Invalid admin credentials!');
    }
});

// Show Admin Dashboard
function showAdminDashboard() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('adminDashboardPage').classList.add('active');
    loadAdminDashboard();
}

// Admin Section Navigation
function showAdminSection(section) {
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    
    const sectionMap = {
        'admin-dashboard': 'Admin Dashboard',
        'admin-donors': 'Donors List',
        'admin-receivers': 'Receivers List',
        'admin-donations': 'All Donations'
    };
    
    document.getElementById(section).classList.add('active');
    document.getElementById('adminPageTitle').textContent = sectionMap[section];
    event.target.classList.add('active');
    
    if (section === 'admin-dashboard') loadAdminDashboard();
    if (section === 'admin-donors') loadAdminDonorsList();
    if (section === 'admin-receivers') loadAdminReceiversList();
    if (section === 'admin-donations') loadAdminDonationsList();
}

// Load Admin Dashboard
function loadAdminDashboard() {
    // Calculate statistics
    const totalDonated = donations.reduce((sum, d) => sum + parseInt(d.quantity || 0), 0);
    const totalReceived = requests.filter(r => r.status === 'accepted').reduce((sum, r) => sum + parseInt(r.quantity || 0), 0);
    const activeRequests = donations.filter(d => d.status === 'available' || d.status === 'requested').length;
    const foodReduced = totalReceived;
    
    // Get unique donors and receivers
    const uniqueDonors = new Set(donations.map(d => d.donorEmail)).size;
    const uniqueReceivers = new Set(requests.map(r => r.receiverEmail)).size;
    
    document.getElementById('adminTotalDonated').textContent = totalDonated;
    document.getElementById('adminTotalReceived').textContent = totalReceived;
    document.getElementById('adminActiveRequests').textContent = activeRequests;
    document.getElementById('adminFoodReduced').textContent = foodReduced;
    document.getElementById('adminTotalDonors').textContent = uniqueDonors;
    document.getElementById('adminTotalReceivers').textContent = uniqueReceivers;
    
    // Recent Activity
    const recentDiv = document.getElementById('adminRecentActivity');
    const allActivity = [
        ...donations.map(d => ({ type: 'donation', data: d, date: d.date })),
        ...requests.map(r => ({ type: 'request', data: r, date: r.date }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
    
    if (allActivity.length === 0) {
        recentDiv.innerHTML = '<p class="no-data">No activity yet</p>';
    } else {
        let html = '<table><thead><tr><th>Type</th><th>Item</th><th>User</th><th>Status</th><th>Date</th></tr></thead><tbody>';
        allActivity.forEach(activity => {
            if (activity.type === 'donation') {
                const d = activity.data;
                html += `<tr>
                    <td><span class="badge badge-green">Donation</span></td>
                    <td>${d.foodItem}</td>
                    <td>${d.donor}</td>
                    <td>${d.status}</td>
                    <td>${new Date(d.date).toLocaleString()}</td>
                </tr>`;
            } else {
                const r = activity.data;
                html += `<tr>
                    <td><span class="badge badge-red">Request</span></td>
                    <td>${r.foodItem}</td>
                    <td>${r.receiverEmail}</td>
                    <td>${r.status}</td>
                    <td>${new Date(r.date).toLocaleString()}</td>
                </tr>`;
            }
        });
        html += '</tbody></table>';
        recentDiv.innerHTML = html;
    }
    
    // Create overview chart
    createAdminOverviewChart();
}

// Create Admin Overview Chart
function createAdminOverviewChart() {
    const ctx = document.getElementById('adminOverviewChart');
    if (!ctx) return;
    
    if (adminChartInstance) {
        adminChartInstance.destroy();
    }
    
    const availableDonations = donations.filter(d => d.status === 'available').length;
    const acceptedDonations = donations.filter(d => d.status === 'accepted').length;
    const rejectedDonations = donations.filter(d => d.status === 'rejected').length;
    const requestedDonations = donations.filter(d => d.status === 'requested').length;
    
    adminChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Available', 'Requested', 'Accepted', 'Rejected'],
            datasets: [{
                label: 'Number of Donations',
                data: [availableDonations, requestedDonations, acceptedDonations, rejectedDonations],
                backgroundColor: ['#3498db', '#f59e0b', '#22c55e', '#ef4444'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: 'Donation Status Overview',
                    font: {
                        size: 16
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

// Load Admin Donors List
function loadAdminDonorsList() {
    const donorEmails = [...new Set(donations.map(d => d.donorEmail))];
    const div = document.getElementById('adminDonorsList');
    
    if (donorEmails.length === 0) {
        div.innerHTML = '<p class="no-data">No donors yet</p>';
    } else {
        let html = '<table><thead><tr><th>Donor Name</th><th>Email</th><th>Total Donations</th><th>Total Servings</th><th>Status</th></tr></thead><tbody>';
        donorEmails.forEach(email => {
            const donorDonations = donations.filter(d => d.donorEmail === email);
            const donorName = donorDonations[0].donor;
            const totalServings = donorDonations.reduce((sum, d) => sum + parseInt(d.quantity || 0), 0);
            const activeCount = donorDonations.filter(d => d.status === 'available').length;
            
            html += `<tr>
                <td>${donorName}</td>
                <td>${email}</td>
                <td>${donorDonations.length}</td>
                <td>${totalServings} servings</td>
                <td><span class="badge badge-green">${activeCount} Active</span></td>
            </tr>`;
        });
        html += '</tbody></table>';
        div.innerHTML = html;
    }
}

// Load Admin Receivers List
function loadAdminReceiversList() {
    const receiverEmails = [...new Set(requests.map(r => r.receiverEmail))];
    const div = document.getElementById('adminReceiversList');
    
    if (receiverEmails.length === 0) {
        div.innerHTML = '<p class="no-data">No receivers yet</p>';
    } else {
        let html = '<table><thead><tr><th>Receiver Email</th><th>Total Requests</th><th>Accepted</th><th>Pending</th><th>Total Servings</th></tr></thead><tbody>';
        receiverEmails.forEach(email => {
            const receiverRequests = requests.filter(r => r.receiverEmail === email);
            const acceptedCount = receiverRequests.filter(r => r.status === 'accepted').length;
            const pendingCount = receiverRequests.filter(r => r.status === 'requested').length;
            const totalServings = receiverRequests.filter(r => r.status === 'accepted').reduce((sum, r) => sum + parseInt(r.quantity || 0), 0);
            
            html += `<tr>
                <td>${email}</td>
                <td>${receiverRequests.length}</td>
                <td><span class="badge badge-green">${acceptedCount}</span></td>
                <td><span class="badge badge-red">${pendingCount}</span></td>
                <td>${totalServings} servings</td>
            </tr>`;
        });
        html += '</tbody></table>';
        div.innerHTML = html;
    }
}

// Load Admin Donations List
function loadAdminDonationsList() {
    const div = document.getElementById('adminDonationsList');
    
    if (donations.length === 0) {
        div.innerHTML = '<p class="no-data">No donations yet</p>';
    } else {
        let html = '<table><thead><tr><th>Food Item</th><th>Donor</th><th>Quantity</th><th>Location</th><th>Food Type</th><th>Status</th><th>Date</th></tr></thead><tbody>';
        donations.slice().reverse().forEach(d => {
            const statusColor = d.status === 'accepted' ? 'green' : d.status === 'rejected' ? 'red' : d.status === 'requested' ? 'orange' : 'blue';
            const foodTypeBadge = d.foodType === 'vegetarian' ? 'Veg' : 'Non-Veg';
            
            html += `<tr>
                <td>${d.foodItem}</td>
                <td>${d.donor}</td>
                <td>${d.quantity} servings</td>
                <td>${d.location}</td>
                <td>${foodTypeBadge}</td>
                <td><span style="color: ${statusColor}">${d.status}</span></td>
                <td>${new Date(d.date).toLocaleDateString()}</td>
            </tr>`;
        });
        html += '</tbody></table>';
        div.innerHTML = html;
    }
}

// Admin Logout
function adminLogout() {
    isAdmin = false;
    showLanding();
}


// Settings Functions
function toggleSettings() {
    const menu = document.getElementById('settingsMenu');
    menu.classList.toggle('active');
}

// Close settings menu when clicking outside
document.addEventListener('click', function(event) {
    const settingsDropdown = document.querySelector('.settings-dropdown');
    const settingsMenu = document.getElementById('settingsMenu');
    
    if (settingsDropdown && !settingsDropdown.contains(event.target)) {
        if (settingsMenu) {
            settingsMenu.classList.remove('active');
        }
    }
});

// Change Language
function changeLanguage() {
    const language = document.getElementById('languageSelect').value;
    localStorage.setItem('foodloop_language', language);
    
    // In a real application, you would load language files here
    alert(`Language changed to: ${language}. (Language translation not implemented in demo)`);
}

// Change Theme
function changeTheme() {
    const theme = document.getElementById('themeSelect').value;
    localStorage.setItem('foodloop_theme', theme);
    
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
    }
}

// Load saved settings
function loadSettings() {
    const savedTheme = localStorage.getItem('foodloop_theme');
    const savedLanguage = localStorage.getItem('foodloop_language');
    
    if (savedTheme) {
        const themeSelect = document.getElementById('themeSelect');
        if (themeSelect) {
            themeSelect.value = savedTheme;
        }
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
        }
    }
    
    if (savedLanguage) {
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.value = savedLanguage;
        }
    }
}
