'use client';

import { useState, useEffect, FormEvent } from 'react';
import { X, Loader2 } from 'lucide-react';

export default function HireVetPage() {
  /* modal */
  const [open, setOpen] = useState(false);

  /* submission state (mirrors SignUpPage) */
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  /* close modal with Esc */
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keyup', esc);
    return () => window.removeEventListener('keyup', esc);
  }, []);

  /* POST job (same style as signup) */
  const postJob = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const form = e.currentTarget as HTMLFormElement;
    const data = Object.fromEntries(new FormData(form));

    /* simple validation example */
    if (!(data.title && data.description && data.location)) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      const res = await fetch('https://veteritech.onrender.com/jobs/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      const result = await res.json();

      if (!res.ok) {
        setError(result.message || 'Failed to post job. Please try again.');
        return;
      }

      alert('Job posted successfully! Our vets will reach out soon.');
      setOpen(false);
      form.reset();
    } catch (err) {
      console.error(err);
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ---------- page markup ---------- */
  return (
    <main className="p-6 md:p-12 bg-gray-50 text-[#2d2f16] space-y-16">
      {/* Hero */}
      <section className="bg-white rounded-xl shadow-md p-8 text-center">
        <h1 className="text-4xl font-extrabold text-gray-800 mb-4">
          Healthy Animals, Thriving Farm
        </h1>
        <p className="text-lg text-gray-700 max-w-2xl mx-auto">
          A professional veterinarian is your best investment in productivity and peace of mind.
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
          ['🩺 Prevent Costly Diseases', 'Routine check‑ups detect issues early—saving animals and money.'],
          ['📊 Boost Productivity', 'Healthy livestock gain weight faster and produce more.'],
          ['💡 Expert Advice', 'Get tailored feeding, breeding and housing recommendations.'],
        ].map(([title, desc]) => (
          <div key={title} className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
            <p className="text-gray-700 text-sm">{desc}</p>
          </div>
        ))}
      </section>

      {/* CTA */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold">Ready to secure your farm’s future?</h2>
        <p className="max-w-xl mx-auto">Post your job in minutes. Qualified vets will respond.</p>
        <button
          onClick={() => setOpen(true)}
          className="bg-amber-400 text-[#2d2f16] px-10 py-3 rounded-lg font-semibold hover:bg-white transition"
        >
          Post a Vet Job Now
        </button>
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />

          <div className="relative w-full max-w-lg bg-white rounded-xl shadow-lg p-6 md:p-8 z-10">
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              <X size={20} />
            </button>

            <h3 className="text-2xl font-bold text-gray-800 mb-4">Post a Vet Job</h3>

            <form onSubmit={postJob} className="space-y-4">
              <input
                name="title"
                required
                placeholder="Job Title"
                className="w-full px-4 py-2 border rounded-md placeholder-gray-500 focus:outline-none"
              />
              <textarea
                name="description"
                required
                placeholder="Describe the issue, animals, etc."
                className="w-full h-28 px-4 py-2 border rounded-md resize-none placeholder-gray-500 focus:outline-none"
              />
              <div className="flex gap-4">
                <input
                  name="location"
                  required
                  placeholder="Location"
                  className="flex-1 px-4 py-2 border rounded-md placeholder-gray-500 focus:outline-none"
                />
                <input
                  name="animal"
                  required
                  placeholder="Animal Type"
                  className="flex-1 px-4 py-2 border rounded-md placeholder-gray-500 focus:outline-none"
                />
              </div>
              <input
                name="contact"
                required
                type="tel"
                placeholder="Contact Number"
                className="w-full px-4 py-2 border rounded-md placeholder-gray-500 focus:outline-none"
              />

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex justify-end gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-100 transition"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-green-800 text-white rounded-md font-semibold hover:bg-green-700 transition flex items-center gap-2"
                >
                  {loading && <Loader2 size={16} className="animate-spin" />}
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
