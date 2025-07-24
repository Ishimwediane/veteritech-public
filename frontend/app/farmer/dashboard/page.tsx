'use client';
import Link from 'next/link';

export default function FarmerHomePage() {
  return (
    <section className="p-6 md:p-12 bg-gray-50 text-[#2d2f16] space-y-16">
      {/* Hero */}
      <header className="text-center bg-white rounded-xl shadow-md p-8">
        <h1 className="text-4xl font-extrabold text-gray-800 mb-3">
          Empower Your Farm with Veteri<span className="text-amber-400">Tech</span>
        </h1>
        <p className="text-lg text-gray-700 mb-6">
          Find vets, shop farm products, and boost productivity — all in one place.
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <button className="bg-amber-400 text-[#2d2f16] px-6 py-2 rounded-md font-semibold hover:bg-amber-500 transition">
            Explore Products
          </button>
          <Link href="/farmer/postjob">
          <button className="border border-amber-400 text-amber-400 px-6 py-2 rounded-md font-semibold hover:bg-amber-400 hover:text-[#2d2f16] transition">
            Post a Vet Job
          </button>
          
          </Link>
        </div>
      </header>

      {/* Key Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        {[
          ['12K+', 'Farmers Joined'],
          ['3K+', 'Qualified Vets'],
          ['250K+', 'Products Shipped'],
          ['98%', 'Positive Results'],
        ].map(([num, label]) => (
          <div key={label} className="bg-white rounded-xl shadow p-6">
            <p className="text-3xl font-extrabold text-amber-400">{num}</p>
            <p className="text-sm text-gray-700">{label}</p>
          </div>
        ))}
      </section>

      {/* What You Can Do */}
      <section>
        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
          What You Can Do
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            ['🛒 Buy Animal Products', 'Access quality feeds and vet supplies at your convenience.'],
            ['👨‍⚕️ Hire a Veterinarian', 'Connect with trusted veterinary experts near you.'],
            ['💬 Ask a Question', 'Get expert answers to your livestock and crop concerns.'],
            ['🌾 Learn New Methods', 'Explore resources to boost farm productivity.'],
            ['💼 Manage Vet Jobs', 'Track jobs, saved vets, and vet applications.'],
            ['📈 Monitor Growth', 'Keep tabs on your farm’s health and progress.'],
          ].map(([title, desc]) => (
            <div key={title} className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
              <p className="text-gray-700 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}

      {/* Latest Guides */}
      <section>
        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
          Latest Guides & Tips
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            ['Boost Calf Immunity in 3 Steps', '/blog/calf‑immunity'],
            ['Choosing the Right Feed', '/blog/feed‑guide'],
            ['Prevent Common Goat Diseases', '/blog/goat‑diseases'],
          ].map(([title, href]) => (
            <a
              key={href}
              href={href}
              className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition block"
            >
              <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
              <p className="text-gray-600 text-sm">
                Practical tips from our veterinary experts. Read more →
              </p>
            </a>
          ))}
        </div>
      </section>


      {/* FAQ */}
      <section className="bg-white rounded-xl shadow p-6">
        <h2 className="text-2xl font-bold mb-4 text-gray-800 text-center">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            ['Is VeteriTech free for farmers?', 'Yes! Browsing products, posting jobs, and accessing resources are free.'],
            ['How do I pay for products?', 'We support mobile money, credit/debit cards, and cash on delivery in selected regions.'],
            ['Are the vets verified?', 'All vets are licensed and vetted by our quality‑assurance team before appearing on the platform.'],
          ].map(([q, a]) => (
            <details key={q} className="group">
              <summary className="cursor-pointer font-medium text-gray-800 group-open:text-amber-600">
                {q}
              </summary>
              <p className="mt-2 text-gray-700 text-sm">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-3">
          Stay updated with farming tips & exclusive deals
        </h2>
        <form className="flex justify-center gap-2 flex-wrap">
          <input
            type="email"
            placeholder="Your email address"
            className="px-4 py-2 rounded-l-md border border-amber-400 placeholder-gray-500 focus:outline-none"
          />
          
        </form>
      </section>
    </section>
  );
}
