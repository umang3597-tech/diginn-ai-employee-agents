
const axios = require('axios');

const API_URL = 'https://diginn-backend-rh6j.vercel.app';
// const API_URL = 'http://localhost:3000/api'; // Use this if testing via Next.js proxy, but direct backend is better for isolation

const run = async () => {
    const timestamp = Date.now();
    const user = {
        name: `Test User ${timestamp}`,
        email: `test_user_${timestamp}@example.com`,
        password: 'password123',
        role: 'restaurant'
    };

    console.log(`1. Creating User: ${user.email}`);
    try {
        const signupRes = await axios.post(`${API_URL}/api/auth/signup`, user);
        console.log('✅ Signup Successful:', signupRes.data);
    } catch (error) {
        console.error('❌ Signup Failed:', error.response?.data || error.message);
        return;
    }

    console.log('\n2. Logging In...');
    let token;
    let userId;
    try {
        const loginRes = await axios.post(`${API_URL}/api/auth/login`, {
            email: user.email,
            password: user.password
        });
        console.log('✅ Login Successful');
        token = loginRes.data.token;
        // Verify response structure
        if (!token) throw new Error('No token returned');
        console.log('Token received.');
    } catch (error) {
        console.error('❌ Login Failed:', error.response?.data || error.message);
        return;
    }

    console.log('\n3. Creating Restaurant (Onboarding)...');
    const restaurantData = {
        name: `Test Restaurant ${timestamp}`,
        cuisine: 'Italian',
        phone: '1234567890',
        diningCategories: ['Family', 'Couple Dine'],
        logo: 'https://via.placeholder.com/150',
        address: '123 Test Street, Test City',
        location: {
            type: 'Point',
            coordinates: [-73.935242, 40.730610] // Example NY coordinates
        },
        plan: 'free'
    };

    try {
        const createRes = await axios.post(`${API_URL}/api/restaurants`, restaurantData, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        console.log('✅ Restaurant Creation Successful:', createRes.data);
        console.log('\n🎉 FULL FLOW VERIFIED SUCCESSFULLY!');
    } catch (error) {
        console.error('❌ Onboarding Failed:', error.response?.data || error.message);
        if (error.response?.data) {
            console.error('Details:', JSON.stringify(error.response.data, null, 2));
        }
    }
};

run();
