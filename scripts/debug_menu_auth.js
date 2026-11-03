
const axios = require('axios');
const API_URL = 'https://diginn-backend-rh6j.vercel.app';

// Change these to the credentials you are testing with, or use a new random one
const EMAIL = "admin@test.com"; // Try to reproduce with a known account if possible, or create new
const PASSWORD = "password123";

const run = async () => {
    console.log('1. Attempting Login...');
    try {
        // 1. Create a NEW user to ensure clean state
        const timestamp = Date.now();
        const email = `debug_${timestamp}@test.com`;

        console.log(`Creating fresh user: ${email}`);
        const signupRes = await axios.post(`${API_URL}/api/auth/signup`, {
            name: "Debug User",
            email: email,
            password: "password123",
            role: "restaurant"
        });
        const token = signupRes.data.token;
        console.log('✅ Signup successful. Token obtained.');

        // Simple decode
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        const decoded = JSON.parse(jsonPayload);
        console.log("Token User ID:", decoded.id || decoded._id || decoded.userId);

        // 2. Create Restaurant
        console.log('2. Creating Restaurant...');
        const restRes = await axios.post(`${API_URL}/api/restaurants`, {
            name: "Debug Rest",
            cuisine: "Test",
            phone: "123",
            diningCategories: [],
            address: "Test Addr",
            location: { type: 'Point', coordinates: [0, 0] },
            plan: 'free'
        }, { headers: { Authorization: `Bearer ${token}` } });

        const restaurantId = restRes.data._id;
        console.log(`✅ Restaurant Created: ${restaurantId}`);
        console.log('Restaurant Object Owner:', restRes.data.user || restRes.data.owner || "No owner field");
        console.log('Full Restaurant Object:', JSON.stringify(restRes.data, null, 2));

        // 3. Try to UPDATE Menu (Simulate the failure)
        console.log(`3. Attempting PUT /api/restaurants/${restaurantId} (Menu Add)...`);

        const menuUpdate = {
            menu: [{ name: "Debug Pizza", price: 10, category: "Mains", inStock: true }]
        };

        const updateRes = await axios.put(`${API_URL}/api/restaurants/${restaurantId}`, menuUpdate, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('✅ Menu Update Response:', updateRes.status, updateRes.data.menu?.length ? "Items found" : "No items");

    } catch (err) {
        console.log('❌ Error:');
        if (err.response) {
            console.log(`Status: ${err.response.status}`);
            console.log('Data:', JSON.stringify(err.response.data, null, 2));
        } else {
            console.log(err.message);
        }
    }
};

run();
