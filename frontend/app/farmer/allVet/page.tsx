'use client';

import React, { useState, useEffect } from 'react';
import { Search, Mail, MapPin, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';
import Link from 'next/link';

interface Veterinarian {
  id: number;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
  isActive: boolean;
  specialization: string | null;
  availability: string | null;
  address: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: {
    veterinarians: Veterinarian[];
  };
}

// Custom UI Components
const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white rounded-lg border border-gray-200 shadow-sm ${className}`}>{children}</div>
);

const CardHeader = ({ children }: { children: React.ReactNode }) => <div className="p-6 pb-4">{children}</div>;

const CardTitle = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <h3 className={`font-semibold leading-none tracking-tight ${className}`}>{children}</h3>
);

const CardContent = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`p-6 pt-0 ${className}`}>{children}</div>
);

const Input = ({
  placeholder,
  value,
  onChange,
  className = '',
}: {
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}) => (
  <input
    type="text"
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    className={`flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
  />
);

const Badge = ({
  children,
  variant = 'default',
}: {
  children: React.ReactNode;
  variant?: 'default' | 'secondary' | 'outline';
}) => {
  const variants = {
    default: 'bg-blue-100 text-blue-800 border-blue-200',
    secondary: 'bg-gray-100 text-gray-800 border-gray-200',
    outline: 'bg-white text-gray-700 border-gray-300',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors ${variants[variant]}`}
    >
      {children}
    </span>
  );
};

const Skeleton = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-gray-200 ${className}`} />
);

export default function VeterinariansPage() {
  const [veterinarians, setVeterinarians] = useState<Veterinarian[]>([]);
  const [filteredVeterinarians, setFilteredVeterinarians] = useState<Veterinarian[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchVeterinarians();
  }, []);

  useEffect(() => {
    const filtered = veterinarians.filter(
      (vet) =>
        vet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vet.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (vet.specialization && vet.specialization.toLowerCase().includes(searchTerm.toLowerCase())),
    );
    setFilteredVeterinarians(filtered);
  }, [searchTerm, veterinarians]);

  const fetchVeterinarians = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://veteritech.onrender.com/users/users/veterinarians');

      if (!response.ok) {
        throw new Error('Failed to fetch veterinarians');
      }

      const data: ApiResponse = await response.json();

      if (data.success) {
        setVeterinarians(data.data.veterinarians);
        setFilteredVeterinarians(data.data.veterinarians);
      } else {
        throw new Error(data.message || 'Failed to fetch veterinarians');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <Skeleton className="h-10 w-64 mb-4" />
          <Skeleton className="h-4 w-96 mb-6" />
          <Skeleton className="h-10 w-full max-w-md" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="text-center">
          <div className="text-red-500 text-lg font-semibold mb-2">Error Loading Veterinarians</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchVeterinarians}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Veterinarians Directory</h1>
          <p className="text-gray-600 mb-6">Browse our network of {veterinarians.length} registered veterinarians</p>

          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search by name, email, or specialization..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {filteredVeterinarians.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              {searchTerm ? 'No veterinarians found matching your search.' : 'No veterinarians available.'}
            </p>
          </div>
        ) : (
          <>
            <div className="mb-4 text-sm text-gray-500">
              Showing {filteredVeterinarians.length} of {veterinarians.length} veterinarians
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVeterinarians.map((vet) => (
                <Card key={vet.id} className="hover:shadow-lg transition-shadow duration-200">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg text-gray-900">{vet.name}</CardTitle>
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <Badge variant={vet.isActive ? 'default' : 'secondary'}>
                            {vet.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                          <Badge variant={vet.isVerified ? 'default' : 'outline'}>
                            {vet.isVerified ? (
                              <CheckCircle className="h-3 w-3 mr-1" />
                            ) : (
                              <XCircle className="h-3 w-3 mr-1" />
                            )}
                            {vet.isVerified ? 'Verified' : 'Unverified'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
                      <span className="truncate">{vet.email}</span>
                    </div>

                    {vet.specialization && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <div className="h-4 w-4 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <div className="h-2 w-2 rounded-full bg-blue-600" />
                        </div>
                        <span>{vet.specialization}</span>
                      </div>
                    )}

                    {vet.availability && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="h-4 w-4 text-gray-400 flex-shrink-0" />
                        <span>{vet.availability}</span>
                      </div>
                    )}

                    {vet.address && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0" />
                        <span className="truncate">{vet.address}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-xs text-gray-500 pt-2 border-t border-gray-100">
                      <Calendar className="h-3 w-3 flex-shrink-0" />
                      <span>Joined {formatDate(vet.createdAt)}</span>
                    </div>

                    {/* Chat Button */}
                    <Link href={`/farmer/messages/chart/${vet.id}`}>
  <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
    Message
  </button>
</Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
