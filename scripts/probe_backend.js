
const axios = require('axios');

const API_URL = 'https://diginn-backend-rh6j.vercel.app';
const ENDPOINTS = [
    '/api/auth/signup',
    '/auth/signup',
    '/api/auth/register',
    '/api/health',
    '/health',
    '/'
];

const probe = async () => {
    console.log(`Probing Base URL: ${API_URL}`);

    for (const path of ENDPOINTS) {
        try {
            console.log(`\nTesting ${path}...`);
            // Method depends on endpoint type, but POST'ing to health usually fails with 404/405 if not allowed, 
            // but we want to see if the ROUTE exists.
            // We'll try GET for health/root, POST for others.
            const method = (path.includes('health') || path === '/') ? 'GET' : 'POST';

            const res = await axios({
                method,
                url: `${API_URL}${path}`,
                data: method === 'POST' ? { email: 'test@probe.com', password: '123', name: 'Probe' } : undefined,
                validateStatus: () => true // Resolve promise for all status codes
            });

            console.log(`👉 ${path} : Status ${res.status}`);
            if (res.status !== 404) {
                console.log('   (Possible Match!)');
                console.log('   Response:', res.data ? JSON.stringify(res.data).substring(0, 100) : 'No data');
            }
        } catch (err) {
            console.error(`👉 ${path} : Error ${err.message}`);
        }
    }
};

probe();
