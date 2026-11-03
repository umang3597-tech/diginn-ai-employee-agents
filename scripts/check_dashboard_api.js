
const axios = require('axios');

const API_URL = 'https://diginn-backend-rh6j.vercel.app';

const run = async () => {
    console.log('1. Logging in to get token...');
    // Use a known test user or create a new one? 
    // Let's create a new one to be safe and isolated.
    const timestamp = Date.now();
    const user = {
        name: `Dash Test ${timestamp}`,
        email: `dash_${timestamp}@example.com`,
        password: 'password123',
        role: 'restaurant'
    };

    let token;
    try {
        // Signup
        const signupRes = await axios.post(`${API_URL}/api/auth/signup`, user);
        token = signupRes.data.token;
        console.log('✅ Signup Successful');

        // Create Restaurant (Onboarding)
        const resData = {
            name: `Bistro ${timestamp}`,
            cuisine: 'French',
            phone: '1234567890',
            diningCategories: ['Fine Dining'],
            address: '123 Paris St',
            location: { type: 'Point', coordinates: [0, 0] },
            plan: 'free'
        };
        const createRes = await axios.post(`${API_URL}/api/restaurants`, resData, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Restaurant Created:', createRes.data._id);
        const restaurantId = createRes.data._id;

        console.log('\n2. Testing GET /api/restaurants (Dashboard Fetch)...');
        const getRes = await axios.get(`${API_URL}/api/restaurants`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        // Assuming it returns an array
        const fetchedRest = Array.isArray(getRes.data) ? getRes.data[0] : getRes.data;
        if (fetchedRest && fetchedRest.name === resData.name) {
            console.log('✅ Fetched Profile Matches:', fetchedRest.name);
        } else {
            console.error('❌ Profile Mismatch:', fetchedRest);
        }

        console.log('\n3. Testing PUT /api/restaurants/:id (Settings Update)...');
        const updateData = {
            name: `Bistro ${timestamp} Updated`,
            description: 'New Description',
            address: '456 Updated St',
            phone: '9876543210'
        };
        const updateRes = await axios.put(`${API_URL}/api/restaurants/${restaurantId}`, updateData, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('✅ Update Response:', updateRes.status);

        // Verify Update
        const verifyRes = await axios.get(`${API_URL}/api/restaurants`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const updatedRest = Array.isArray(verifyRes.data) ? verifyRes.data[0] : verifyRes.data;
        if (updatedRest.name === updateData.name && updatedRest.phone === updateData.phone) {
            console.log('✅ Profile Successfully Updated!');
        } else {
            console.error('❌ Update Failed Verification:', updatedRest);
        }

    } catch (error) {
        console.error('❌ Test Failed:', error.response?.data || error.message);
    }
};

run();
