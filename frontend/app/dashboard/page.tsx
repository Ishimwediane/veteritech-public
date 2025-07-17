import Sidebar from '@/components/Sidebar';

export default function AdminDashboard() {
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Navbar */}
        <div className="bg-white shadow-md px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-green-800">Welcome Admin 👋</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Admin Name</span>
            <img
              src="https://i.pravatar.cc/300"
              alt="Admin Avatar"
              className="w-10 h-10 rounded-full border-2 border-green-600"
            />
          </div>
        </div>

        {/* Dashboard Cards */}
        <div className="p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
              <h3 className="text-lg font-semibold text-gray-700">Total Users</h3>
              <p className="text-2xl font-bold text-green-700 mt-2">320</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
              <h3 className="text-lg font-semibold text-gray-700">Reports</h3>
              <p className="text-2xl font-bold text-green-700 mt-2">18</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
              <h3 className="text-lg font-semibold text-gray-700">New Signups</h3>
              <p className="text-2xl font-bold text-green-700 mt-2">42</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
