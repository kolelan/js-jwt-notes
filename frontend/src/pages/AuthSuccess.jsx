import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const AuthSuccess = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        // Redirect to dashboard after successful authentication
        if (user) {
            navigate('/');
        }
    }, [user, navigate]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="max-w-md w-full space-y-8">
                <div className="text-center">
                    <div className="mx-auto h-12 w-12 text-green-600">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                        Authentication Successful
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">
                        You have been successfully authenticated. Redirecting to dashboard...
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AuthSuccess;
