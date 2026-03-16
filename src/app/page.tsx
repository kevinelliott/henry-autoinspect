'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [shopName, setShopName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/shops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: shopName }),
      });
      const data = await res.json();
      if (data.id) router.push(`/dashboard/${data.id}`);
    } catch {
      alert('Error creating shop');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-600/20 via-transparent to-red-600/10" />
        <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center font-bold text-lg">AI</div>
            <span className="text-xl font-bold">AutoInspect</span>
          </div>
          <a href="#pricing" className="text-sm text-zinc-400 hover:text-white transition">Pricing</a>
        </nav>

        <div className="relative z-10 max-w-4xl mx-auto px-6 pt-20 pb-32 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500/10 border border-orange-500/20 rounded-full text-orange-400 text-sm mb-8">
            🔧 Trusted by 500+ auto repair shops
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Show customers the <span className="text-orange-500">proof.</span><br />
            Close the <span className="text-orange-500">sale.</span>
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10">
            Digital vehicle inspections with photos that customers review and approve online. 
            No more &quot;I&apos;ll think about it.&quot; Shops using photo inspections see 
            <strong className="text-white"> 30-89% higher repair approval rates.</strong>
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#start" className="px-8 py-4 bg-orange-500 hover:bg-orange-600 rounded-xl font-semibold text-lg transition">
              Start Free — No Card Required
            </a>
            <a href="#how" className="px-8 py-4 bg-zinc-800 hover:bg-zinc-700 rounded-xl font-semibold text-lg transition border border-zinc-700">
              See How It Works
            </a>
          </div>
        </div>
      </div>

      {/* Problem */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">The inspection report problem</h2>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
            Customers don&apos;t trust what they can&apos;t see. Paper inspection reports and phone calls 
            leave money on the table.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: '📋', title: 'Paper Reports', desc: 'Handwritten checklists customers never look at. No photos, no proof, no trust. Average approval rate: 35%.' },
            { icon: '📞', title: 'Phone Tag', desc: '"We found some issues..." Customers can\'t visualize the problem. They say "let me think about it" and never call back.' },
            { icon: '💸', title: 'Lost Revenue', desc: 'Average shop loses $50K-120K/year in declined recommendations. Not because they\'re wrong — because customers don\'t believe them.' },
          ].map((item, i) => (
            <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
              <div className="text-4xl mb-4">{item.icon}</div>
              <h3 className="text-xl font-bold mb-2">{item.title}</h3>
              <p className="text-zinc-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it Works */}
      <section id="how" className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How AutoInspect works</h2>
          <p className="text-zinc-400 text-lg">Three steps. Five minutes. Higher approval rates.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-12">
          {[
            {
              step: '01',
              title: 'Technician inspects & photographs',
              desc: 'Your tech goes through each system — brakes, tires, fluids, electrical — and snaps photos of anything that needs attention. Each finding gets a severity rating and cost estimate.',
              color: 'text-orange-500',
            },
            {
              step: '02',
              title: 'Customer gets a visual report',
              desc: 'One link. No app download. No login. The customer sees every finding with photos, severity indicators, and pricing. Green ✓ for pass, yellow ⚠ for advisory, red 🔴 for urgent.',
              color: 'text-yellow-500',
            },
            {
              step: '03',
              title: 'Customer approves each repair',
              desc: 'They tap approve, decline, or defer on each item. When done, they digitally sign with their name. You get a legally defensible authorization with IP address and timestamp.',
              color: 'text-green-500',
            },
          ].map((item, i) => (
            <div key={i} className="text-center">
              <div className={`text-6xl font-bold ${item.color} mb-4`}>{item.step}</div>
              <h3 className="text-xl font-bold mb-3">{item.title}</h3>
              <p className="text-zinc-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Key Enforcement Feature */}
      <section className="max-w-4xl mx-auto px-6 py-24">
        <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-3xl p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            🔒 No cherry-picking. Every item gets a decision.
          </h2>
          <p className="text-lg text-zinc-300 max-w-2xl mx-auto mb-8">
            Customers <strong>must approve or decline every single item</strong> before they can sign off. 
            No more &quot;just do the oil change&quot; while ignoring the worn brake pads. 
            Every finding requires a conscious decision — approve, decline, or defer.
          </p>
          <div className="grid sm:grid-cols-3 gap-6 text-left">
            <div className="bg-zinc-900/50 rounded-xl p-6">
              <div className="text-green-500 font-bold mb-2">✅ Approved</div>
              <p className="text-sm text-zinc-400">Customer authorizes the repair. Cost added to work order.</p>
            </div>
            <div className="bg-zinc-900/50 rounded-xl p-6">
              <div className="text-red-500 font-bold mb-2">❌ Declined</div>
              <p className="text-sm text-zinc-400">Customer says no. Documented with their signature. Liability transferred.</p>
            </div>
            <div className="bg-zinc-900/50 rounded-xl p-6">
              <div className="text-yellow-500 font-bold mb-2">⏳ Deferred</div>
              <p className="text-sm text-zinc-400">Not now, but acknowledged. Creates a follow-up opportunity.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="grid sm:grid-cols-4 gap-8 text-center">
          {[
            { stat: '89%', label: 'Higher approval rate with photos' },
            { stat: '$847', label: 'Avg additional revenue per inspection' },
            { stat: '5 min', label: 'Average inspection time' },
            { stat: '0', label: 'Apps for customers to download' },
          ].map((item, i) => (
            <div key={i}>
              <div className="text-4xl md:text-5xl font-bold text-orange-500 mb-2">{item.stat}</div>
              <div className="text-zinc-400">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, shop-friendly pricing</h2>
          <p className="text-zinc-400 text-lg">One inspection pays for the whole month. Seriously.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              name: 'Starter',
              price: '$0',
              period: 'forever',
              desc: 'Try it with your next customer',
              features: ['10 inspections/month', 'Photo uploads', 'Customer review portal', 'Digital signatures', 'Basic categories'],
              cta: 'Start Free',
              highlight: false,
            },
            {
              name: 'Professional',
              price: '$29',
              period: '/month',
              desc: 'For shops doing 100+ inspections',
              features: ['Unlimited inspections', 'All 15 inspection categories', 'Custom shop branding', 'Vehicle history tracking', 'Priority support', 'PDF export'],
              cta: 'Start Free Trial',
              highlight: true,
            },
            {
              name: 'Enterprise',
              price: '$79',
              period: '/month',
              desc: 'Multi-location shops & chains',
              features: ['Everything in Pro', 'Multiple locations', 'Team management', 'API access', 'Analytics dashboard', 'White-label reports'],
              cta: 'Contact Sales',
              highlight: false,
            },
          ].map((plan, i) => (
            <div key={i} className={`rounded-2xl p-8 ${plan.highlight ? 'bg-orange-500 text-white ring-2 ring-orange-400' : 'bg-zinc-900 border border-zinc-800'}`}>
              <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
              <p className={`text-sm mb-4 ${plan.highlight ? 'text-orange-100' : 'text-zinc-400'}`}>{plan.desc}</p>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className={plan.highlight ? 'text-orange-100' : 'text-zinc-400'}>{plan.period}</span>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((f, j) => (
                  <li key={j} className="flex items-center gap-2 text-sm">
                    <span>✓</span> {f}
                  </li>
                ))}
              </ul>
              <a href="#start" className={`block text-center py-3 rounded-xl font-semibold transition ${plan.highlight ? 'bg-white text-orange-600 hover:bg-orange-50' : 'bg-zinc-800 hover:bg-zinc-700'}`}>
                {plan.cta}
              </a>
            </div>
          ))}
        </div>
        <p className="text-center text-zinc-500 mt-8 text-sm">
          Compare: AutoVitals $200+/mo • Tekmetric $199/mo • AutoServe1 $150+/mo
        </p>
      </section>

      {/* Competitors */}
      <section className="max-w-4xl mx-auto px-6 py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Why shops switch to AutoInspect</h2>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-4 gap-4 p-4 bg-zinc-800/50 font-semibold text-sm">
            <div>Feature</div>
            <div className="text-orange-500">AutoInspect</div>
            <div className="text-zinc-400">AutoVitals</div>
            <div className="text-zinc-400">Tekmetric</div>
          </div>
          {[
            ['Photo inspections', '✅', '✅', '✅'],
            ['Customer approval portal', '✅', '❌', '❌'],
            ['Per-item approve/decline', '✅', '❌', '❌'],
            ['Digital signatures', '✅', '❌', '❌'],
            ['No app download', '✅', '❌', '✅'],
            ['Starting price', '$0/mo', '$200/mo', '$199/mo'],
          ].map((row, i) => (
            <div key={i} className="grid grid-cols-4 gap-4 p-4 border-t border-zinc-800 text-sm">
              {row.map((cell, j) => (
                <div key={j} className={j === 0 ? 'text-zinc-300' : j === 1 ? 'text-orange-400 font-medium' : 'text-zinc-500'}>{cell}</div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* CTA / Create Shop */}
      <section id="start" className="max-w-xl mx-auto px-6 py-24">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-2">Start your first inspection in 60 seconds</h2>
          <p className="text-zinc-400 mb-6">No credit card. No setup wizard. Just enter your shop name.</p>
          <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="Your shop name (e.g., Mike's Auto)"
              className="flex-1 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-white"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-orange-500 hover:bg-orange-600 rounded-xl font-semibold whitespace-nowrap transition disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Shop →'}
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-zinc-500 text-sm">
          <p>© 2026 AutoInspect. Built for shops that want to get paid for the work they recommend.</p>
        </div>
      </footer>
    </div>
  );
}
