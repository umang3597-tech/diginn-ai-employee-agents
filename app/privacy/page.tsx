import React from 'react';

export default function PrivacyPage() {
    return (
        <div className="min-h-screen pt-4 px-4 md:px-8 max-w-7xl mx-auto">
            <h1 className="text-4xl font-bold mb-8 text-gradient">Privacy Policy</h1>
            <div className="prose prose-invert max-w-none">
                <p className="text-gray-300">
                    At DIGINN, we take your privacy seriously. This Privacy Policy explains how we collect, use, and protect your personal information.
                </p>

                <h2 className="text-2xl font-semibold mt-8 mb-4 text-white">1. Information We Collect</h2>
                <p className="text-gray-300">
                    We collect information you provide directly to us, such as when you create an account, make a purchase, or contact us for support.
                </p>

                <h2 className="text-2xl font-semibold mt-8 mb-4 text-white">2. How We Use Your Information</h2>
                <p className="text-gray-300">
                    We use the information we collect to provide, maintain, and improve our services, to process your transactions, and to communicate with you.
                </p>

                <h2 className="text-2xl font-semibold mt-8 mb-4 text-white">3. Contact Us</h2>
                <p className="text-gray-300">
                    If you have any questions about this Privacy Policy, please contact us.
                </p>
            </div>
        </div>
    );
}
