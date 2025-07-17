'use client';
import { useAuth } from '@/app/context/AuthContext';

const FarmerDashboardPage = () => {
    const { user } = useAuth();

    if (!user) {
        return <div>Loading farmer data...</div>
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-green-800">Welcome to your Farmer's Hub, {user.name}!</h1>
            <p className="mt-4 text-lg text-gray-700">
                This is your central place to manage your livestock, view market prices for products, and connect with veterinarians.
            </p>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow">
                    <h2 className="text-xl font-semibold text-green-700">My Livestock</h2>
                    <p className="mt-2 text-gray-600">View and manage the health records of your animals.</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow">
                    <h2 className="text-xl font-semibold text-green-700">Product Market</h2>
                    <p className="mt-2 text-gray-600">Buy feed, medicine, and other essential supplies.</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow">
                    <h2 className="text-xl font-semibold text-green-700">Book a Vet</h2>
                    <p className="mt-2 text-gray-600">Schedule a new consultation with an available expert.</p>
                </div>
            </div>
        </div>
    );
};
export default FarmerDashboardPage;