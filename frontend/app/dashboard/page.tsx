'use client';
import { useAuth } from '../context/AuthContext';

const UserDashboardPage = () => {
    const { user } = useAuth();

    if (!user) {
        return <div>Loading user data...</div>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold">Welcome to Veter-Tech, {user.name}!</h1>
            <p className="mt-4 text-lg">You can browse our products or manage your profile from here.</p>
            <div className="mt-6 p-4 border rounded-lg bg-gray-50">
                <h3 className="font-semibold">Your Account Details:</h3>
                <p>Email: {user.email}</p>
                <p>Account Type: <span className="capitalize">{user.role}</span></p>
            </div>
        </div>
    );
};

export default UserDashboardPage;