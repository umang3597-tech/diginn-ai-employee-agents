'use client';

import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function GoogleLoginButton() {
    const router = useRouter();
    const { login } = useAuth();

    const handleSuccess = async (response: CredentialResponse) => {
        if (response.credential) {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://diginn-backend-rh6j.vercel.app'}/api/auth/google`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include',
                    body: JSON.stringify({ credential: response.credential }),
                });

                const data = await res.json();

                if (res.ok) {
                    // Use login from context
                    login(data);
                    router.push('/'); // Redirect to home or dashboard
                } else {
                    console.error('Google Auth Failed', data);
                    alert('Google Authentication Failed: ' + data.message);
                }
            } catch (error) {
                console.error('Network Error', error);
                alert('Network Error during Login');
            }
        }
    };

    const handleError = () => {
        console.error('Google Access Token Error');
        alert('Google Sign In was unsuccessful. Try again later');
    };

    return (
        <div className="w-full flex justify-center py-2">
            <GoogleLogin
                onSuccess={handleSuccess}
                onError={handleError}
                theme="filled_black"
                shape="pill"
                width="100%"
            />
        </div>
    );
}
