import React from "react";
import { useAuth } from "../context/AuthContext";

interface AdminNavbarProps {
  title?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
}

const AdminNavbar: React.FC<AdminNavbarProps> = ({ title, searchValue, onSearchChange }) => {
  const { user } = useAuth();
  return (
    <div className="bg-white shadow px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4 w-full">
        <input
          type="text"
          placeholder="Search..."
          value={searchValue}
          onChange={e => onSearchChange(e.target.value)}
          className="border rounded px-3 py-1 text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700 w-full max-w-xs"
        />
        {title && (
          <h2 className="text-xl font-bold text-green-800 ml-6 whitespace-nowrap">{title}</h2>
        )}
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-600 font-semibold">{user?.name || "Admin"}</span>
      </div>
    </div>
  );
};

export default AdminNavbar; 