
const axios = require('axios');
const API_URL = 'https://diginn-backend-rh6j.vercel.app';

const run = async () => {
    console.log('1. Setup: Creating User & Restaurant...');
    const timestamp = Date.now();
    let token, restaurantId;

    try {
        // Signup
        const userRes = await axios.post(`${API_URL}/api/auth/signup`, {
            name: `Order Test ${timestamp}`,
            email: `order_${timestamp}@example.com`,
            password: 'password123',
            role: 'restaurant'
        });
        token = userRes.data.token;

        // Create Restaurant
        const restRes = await axios.post(`${API_URL}/api/restaurants`, {
            name: `Order Rest ${timestamp}`,
            cuisine: 'Test',
            phone: '123',
            diningCategories: [],
            address: 'Test Addr',
            location: { type: 'Point', coordinates: [0, 0] },
            plan: 'free'
        }, { headers: { Authorization: `Bearer ${token}` } });
        restaurantId = restRes.data._id;

        // Re-login to get updated token
        const loginRes = await axios.post(`${API_URL}/api/auth/login`, {
            email: `order_${timestamp}@example.com`,
            password: 'password123'
        });
        token = loginRes.data.token;
        console.log(`✅ Organization Ready: ${restaurantId}`);

        // 2. Probe GET /api/orders
        console.log('\n2. Probing GET /api/orders...');
        try {
            const getRes = await axios.get(`${API_URL}/api/orders`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('✅ GET /api/orders Succeeded:', getRes.status);
            console.log('Count:', Array.isArray(getRes.data) ? getRes.data.length : 'Not Array');
        } catch (err) {
            console.log(`❌ GET /api/orders Failed: ${err.response?.status} ${err.response?.statusText}`);
        }

        // 3. Probe POST /api/orders (Seed Data)
        console.log('\n3. Probing POST /api/orders (Seed)...');
        try {
            const orderData = {
                restaurantId: restaurantId,
                items: [{ name: "Test Item", price: 10, quantity: 1 }],
                total: 10,
                customer: "Test Customer",
                status: "New Request",
                platform: "Website"
            };
            const postRes = await axios.post(`${API_URL}/api/orders`, orderData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('✅ POST /api/orders Succeeded:', postRes.status);

            // Verify fetch
            const verifyRes = await axios.get(`${API_URL}/api/orders`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('✅ Fetched Orders Count:', verifyRes.data.length);

        } catch (err) {
            console.log(`❌ POST /api/orders Failed: ${err.response?.status} ${err.response?.statusText}`);
        }

    } catch (err) {
        console.error('Setup Failed:', err.message);
    }
};

run();
