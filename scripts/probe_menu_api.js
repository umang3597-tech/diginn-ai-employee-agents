
const axios = require('axios');
const API_URL = 'https://diginn-backend-rh6j.vercel.app';

const run = async () => {
    console.log('1. Setup: Creating User & Restaurant...');
    const timestamp = Date.now();
    let token, restaurantId;

    try {
        // Signup
        const userRes = await axios.post(`${API_URL}/api/auth/signup`, {
            name: `Menu Test ${timestamp}`,
            email: `menu_${timestamp}@example.com`,
            password: 'password123',
            role: 'restaurant'
        });
        token = userRes.data.token;

        // Create Restaurant
        const restRes = await axios.post(`${API_URL}/api/restaurants`, {
            name: `Menu Rest ${timestamp}`,
            cuisine: 'Test',
            phone: '123',
            diningCategories: [],
            address: 'Test Addr',
            location: { type: 'Point', coordinates: [0, 0] },
            plan: 'free'
        }, { headers: { Authorization: `Bearer ${token}` } });
        restaurantId = restRes.data._id;
        console.log(`✅ Organization Ready: ${restaurantId}`);

        // RE-LOGIN to refresh token with new restaurantId
        console.log('🔄 Refreshing Token...');
        const loginRes = await axios.post(`${API_URL}/api/auth/login`, {
            email: `menu_${timestamp}@example.com`,
            password: 'password123'
        });
        token = loginRes.data.token;
        console.log('✅ Token Refreshed.');

        // 2. Probe POST /api/menu
        console.log('\n2. Probing POST /api/menu...');
        try {
            const menuItem = {
                name: "Test Burger",
                description: "Yum",
                price: 10,
                category: "Mains",
                inStock: true,
                restaurantId: restaurantId // Might be needed in body if not inferred from token/param
            };
            const menuRes = await axios.post(`${API_URL}/api/menu`, menuItem, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('✅ POST /api/menu Succeeded:', menuRes.status);
            console.log(menuRes.data);
        } catch (err) {
            console.log(`❌ POST /api/menu Failed: ${err.response?.status} ${err.response?.statusText}`);
            // console.log(err.response?.data);
        }

        // 3. Probe PUT /api/restaurants/:id (Update Menu Array)
        console.log('\n3. Probing PUT /api/restaurants/:id with menu array...');
        try {
            const updateRes = await axios.put(`${API_URL}/api/restaurants/${restaurantId}`, {
                menu: [{
                    name: "Array Burger",
                    description: "Direct array update",
                    price: 15,
                    category: "Mains",
                    inStock: true
                }]
            }, { headers: { Authorization: `Bearer ${token}` } });
            console.log('✅ PUT /api/restaurants/:id Succeeded:', updateRes.status);
            // console.log(updateRes.data);
        } catch (err) {
            console.log(`❌ PUT /api/restaurants/:id Failed: ${err.response?.status} ${err.response?.statusText}`);
        }

    } catch (err) {
        console.error('Setup Failed:', err.message);
    }
};

run();
