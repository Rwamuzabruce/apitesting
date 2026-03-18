import { Check } from "lucide-react";
import { User } from "@supabase/supabase-js";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

export default function PricingPage({ user }: { user: User | null }) {
  const plans = [
    {
      name: "Free",
      price: "0",
      description: "Perfect for testing and small projects",
      features: [
        "20 Movies limit",
        "10 Series limit",
        "1 Domain allowed",
        "Community support",
        "Standard API speed"
      ],
      buttonText: "Get Started",
      highlight: false
    },
    {
      name: "Full API Access",
      price: "5,000",
      currency: "RWF",
      description: "Unlimited content for professional apps",
      features: [
        "Unlimited Movies",
        "Unlimited Series",
        "Primary Domain included",
        "Priority support",
        "High-speed CDN",
        "Advanced analytics"
      ],
      buttonText: "Upgrade Now",
      highlight: true
    },
    {
      name: "Enterprise",
      price: "Custom",
      description: "Tailored solutions for large scale",
      features: [
        "Custom domain limits",
        "Dedicated account manager",
        "SLA guarantees",
        "Custom API endpoints",
        "White-label options"
      ],
      buttonText: "Contact Sales",
      highlight: false
    }
  ];

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Simple, Transparent <span className="text-emerald-500">Pricing</span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
            Choose the plan that fits your needs. Scale your movie application with our powerful API.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <motion.div 
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative p-8 rounded-2xl border ${
                plan.highlight 
                  ? "bg-zinc-900 border-emerald-500/50 shadow-2xl shadow-emerald-500/10" 
                  : "bg-zinc-950 border-zinc-800"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-emerald-500 text-zinc-950 text-xs font-bold rounded-full uppercase tracking-wider">
                  Most Popular
                </div>
              )}
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">
                    {plan.currency ? plan.currency + " " : "$"}{plan.price}
                  </span>
                  {plan.price !== "Custom" && <span className="text-zinc-500">/one-time</span>}
                </div>
                <p className="text-zinc-400 text-sm mt-2">{plan.description}</p>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm text-zinc-300">
                    <Check className="w-4 h-4 text-emerald-500" />
                    {feature}
                  </li>
                ))}
              </ul>

              {plan.name === "Full API Access" && user ? (
                <form action="https://afripay.africa/checkout" method="post">
                  <input type="hidden" name="amount" value="5000" />
                  <input type="hidden" name="currency" value="RWF" />
                  <input type="hidden" name="comment" value="Full API Access" />
                  <input type="hidden" name="client_token" value={user.email || ""} />
                  <input type="hidden" name="notify_url" value={`${window.location.origin}/api/afripay_webhook`} />
                  <input type="hidden" name="success_url" value={window.location.href} />
                  <button 
                    type="submit"
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded-xl transition-all shadow-lg shadow-emerald-500/20"
                  >
                    Upgrade Now
                  </button>
                </form>
              ) : plan.name === "Enterprise" ? (
                <Link 
                  to="/contact"
                  className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold rounded-xl transition-all block text-center"
                >
                  Contact Sales
                </Link>
              ) : (
                <Link 
                  to={user ? "/dashboard" : "/auth"}
                  className={`w-full py-3 rounded-xl font-semibold transition-all block text-center ${
                    plan.highlight
                      ? "bg-emerald-500 hover:bg-emerald-400 text-zinc-950"
                      : "bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
                  }`}
                >
                  {plan.buttonText}
                </Link>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
