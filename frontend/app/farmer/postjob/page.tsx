'use client';

import { useState, useEffect, FormEvent } from 'react';
import { X } from 'lucide-react';

export default function HireVetPage() {
  /* modal state */
  const [open, setOpen] = useState(false);

  /* close on Esc */
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keyup', esc);
    return () => window.removeEventListener('keyup', esc);
  }, []);

  /* handle submit */
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget as HTMLFormElement));
    console.log('📝 Job posted:', data);
    setOpen(false);
    alert('Job posted! (Check console)');
  };

  return (
    <main className="p-6 md:p-12 bg-gray-50 text-[#2d2f16] space-y-16">
      {/* Hero */}
      <section className="bg-white rounded-xl shadow-md p-8 text-center">
        <h1 className="text-4xl font-extrabold text-gray-800 mb-4">
          Healthy Animals, Thriving Farm
        </h1>
        <p className="text-lg text-gray-700 max-w-2xl mx-auto">
          A professional veterinarian is your best investment in productivity and peace of mind. 
          Discover how the right expert can prevent disease, boost yields, and save you money.
        </p>
        <button
          onClick={() => setOpen(true)}
          className="inline-block mt-6 bg-amber-400 text-[#2d2f16] px-8 py-3 rounded-md font-semibold hover:bg-amber-500 transition"
        >
          Post a Vet Job
        </button>
      </section>

      {/* Why hire a vet */}
      <section className="grid gap-6 md:grid-cols-3">
        {[
          ['🩺 Prevent Costly Diseases', 'Routine check‑ups detect issues early—saving animals and treatment costs.'],
          ['📊 Boost Productivity', 'Healthy livestock gain weight faster and produce more milk or eggs.'],
          ['💡 Expert Advice', 'Get tailored feeding, breeding and housing recommendations for your farm.'],
        ].map(([title, desc]) => (
          <div key={title} className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
            <p className="text-gray-700 text-sm">{desc}</p>
          </div>
        ))}
      </section>

      {/* CTA Banner */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold">Ready to secure your farm’s future?</h2>
        <p className="max-w-xl mx-auto">
          Post your job in minutes. Qualified veterinarians will respond with proposals tailored to your needs.
        </p>
        <button
          onClick={() => setOpen(true)}
          className="bg-amber-400 text-[#2d2f16] px-10 py-3 rounded-lg font-semibold hover:bg-white transition"
        >
          Post a Vet Job Now
        </button>
      </div>

      {/* ───── Modal ───── */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* overlay */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          {/* modal */}
          <div className="relative w-full max-w-lg bg-white rounded-xl shadow-lg p-6 md:p-8 z-10">
            {/* close icon */}
            <button
              onClick={() => setOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <h3 className="text-2xl font-bold text-gray-800 mb-4">Post a Vet Job</h3>

            <form onSubmit={submit} className="space-y-4">
              <input
                name="title"
                required
                type="text"
                placeholder="Job Title (e.g. Treat sick goats)"
                className="w-full px-4 py-2 border rounded-md placeholder-gray-500 focus:outline-none"
              />
              <textarea
                name="description"
                required
                placeholder="Describe the issue, number of animals, location, etc."
                className="w-full px-4 py-2 border rounded-md h-28 resize-none placeholder-gray-500 focus:outline-none"
              />
              <div className="flex gap-4">
                <input
                  name="location"
                  required
                  type="text"
                  placeholder="District / Village"
                  className="flex-1 px-4 py-2 border rounded-md placeholder-gray-500 focus:outline-none"
                />
                <input
                  name="animalType"
                  required
                  type="text"
                  placeholder="Animal Type"
                  className="flex-1 px-4 py-2 border rounded-md placeholder-gray-500 focus:outline-none"
                />
              </div>
              <input
                name="budget"
                type="number"
                placeholder="Budget (optional)"
                className="w-full px-4 py-2 border rounded-md placeholder-gray-500 focus:outline-none"
              />

              <div className="flex justify-end gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                 className="bg-amber-400 text-[#2d2f16] px-10 py-3 rounded-lg font-semibold hover:bg-white transition"
                >
                  Post Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
