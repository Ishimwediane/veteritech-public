'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FcGoogle } from 'react-icons/fc';

const LoginPage = () => {
  const router = useRouter();
  const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());
    console.log('Logging in with:', data);
    alert(`Welcome back, ${data.email}!`);
    router.push('/dashboard'); 
  };

  const handleGoogleSignIn = () => {
    console.log('Logging in with Google...');
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4">
  {/* dark overlay */}
  <div className="absolute inset-0 bg-black/60 -z-10" />

  {/* background image */}
  <div
    className="absolute inset-0 bg-cover bg-center -z-20"
    style={{ backgroundImage: "url(/shared-bg.jpg)" }}
  />

  {/* ⬇️ your existing content goes here ⬇️ */}
  <div className="relative z-10 text-white">
    {/* …login / signup form or other content… */}
  </div>



       
     
      <div className="w-3xl min bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 flex flex-col justify-between h-[85vh] max-h-[750px]">
        
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Welcome Back!
          </h1>
          <p className="text-gray-600">
            Log in to your <span className="text-brand-green font-semibold">Veter-Tech</span> account.
          </p>
        </div>
          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</label>
              <input id="email" name="email" type="email" required className="w-full px-3 py-2 mt-1 bg-white/70 text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green" placeholder="you@example.com" />
            </div>

            <div>
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-sm font-medium text-gray-700">Password</label>
            
              </div>
              
              <input id="password" name="password" type="password" required className="w-full px-3 py-2 mt-1 bg-white/70 text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green" placeholder="••••••••" />
              <Link href="/forgot-password" className="text-xl  text-green-800 hover:underline">Forgot password?</Link>
            </div>

            <button
              type="submit"
              className="w-full py-3 font-bold text-white bg-green-800 rounded-md hover:bg-green-900 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-800"
            >
              Log In
            </button>
          </form>

          <div className="relative flex items-center justify-center my-6">
            <div className="w-full border-t border-gray-400"></div>
            <span className="absolute px-3 text-sm text-gray-600 bg-white/80 backdrop-blur-sm rounded-full">OR</span>
          </div>
          
          <button onClick={handleGoogleSignIn} className="w-full flex items-center  justify-center py-3 border border-gray-300 rounded-4xl bg-green-50 hover:bg-white text-xl font-medium text-gray-700">
              <FcGoogle className="w-5 h-5 mr-2" />
              Continue with Google
          </button>
        
        
        <p className="text-center text-xl text-gray-600">
          Don't have an account?{' '}
         <Link href="/signup" className="font-medium text-green-800 hover:underline">
            Sign Up
         </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;