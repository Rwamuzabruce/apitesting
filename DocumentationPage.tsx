import { Code, Book, Terminal, Shield, Zap, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

export default function DocumentationPage() {
  const sections = [
    {
      id: "getting-started",
      title: "Getting Started",
      icon: <Zap className="w-5 h-5 text-emerald-500" />,
      content: "To start using the CMDB API, you first need to create an account and obtain an API key from your dashboard. Once you have your key, you can start making requests to our endpoints."
    },
    {
      id: "authentication",
      title: "Authentication",
      icon: <Shield className="w-5 h-5 text-emerald-500" />,
      content: "All API requests must include your API key in the 'x-api-key' header. Additionally, requests are validated against your registered domains. Make sure to add your domain in the dashboard settings."
    },
    {
      id: "endpoints",
      title: "Endpoints",
      icon: <Terminal className="w-5 h-5 text-emerald-500" />,
      content: "We provide several endpoints to access movie and series data. The main endpoints are '/api/v1/movies' and '/api/v1/series'. You can filter results by genre, year, and search query."
    },
    {
      id: "sdks",
      title: "SDKs & Libraries",
      icon: <Code className="w-5 h-5 text-emerald-500" />,
      content: "While you can use standard fetch or axios, we recommend using our official JavaScript SDK for the best experience. It handles authentication and caching automatically."
    }
  ];

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-zinc-950">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-4 mb-12"
        >
          <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
            <Book className="w-8 h-8 text-emerald-500" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-white">Documentation</h1>
            <p className="text-zinc-400">Everything you need to integrate CMDB into your apps.</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-1">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-4 px-4">Navigation</h3>
              {sections.map((section) => (
                <a 
                  key={section.id}
                  href={`#${section.id}`} 
                  className="group flex items-center justify-between px-4 py-2 text-sm text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/5 rounded-lg transition-all"
                >
                  <span>{section.title}</span>
                  <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                </a>
              ))}
            </div>
          </aside>

          <main className="lg:col-span-3 space-y-16">
            {sections.map((section, index) => (
              <motion.section 
                key={section.id} 
                id={section.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-zinc-900 rounded-lg border border-zinc-800">
                    {section.icon}
                  </div>
                  <h2 className="text-2xl font-bold text-white">{section.title}</h2>
                </div>
                
                <div className="p-8 bg-zinc-900/30 rounded-2xl border border-zinc-800/50 text-zinc-300 leading-relaxed backdrop-blur-sm">
                  {section.content}
                </div>

                <div className="relative group">
                  <div className="absolute -inset-px bg-gradient-to-r from-emerald-500/20 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative bg-zinc-950 p-6 rounded-xl border border-zinc-800 font-mono text-sm overflow-x-auto">
                    <div className="flex items-center justify-between mb-4 border-b border-zinc-800/50 pb-4">
                      <span className="text-zinc-500 text-xs uppercase tracking-widest">Example Request</span>
                      <div className="flex gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-zinc-800" />
                        <div className="w-2 h-2 rounded-full bg-zinc-800" />
                        <div className="w-2 h-2 rounded-full bg-zinc-800" />
                      </div>
                    </div>
                    <pre className="text-emerald-400">
                      {`// Example API Call
fetch('https://cmdb-api.com/api/v1/movies', {
  headers: {
    'x-api-key': 'YOUR_API_KEY'
  }
})
.then(res => res.json())
.then(data => console.log(data));`}
                    </pre>
                  </div>
                </div>
              </motion.section>
            ))}
          </main>
        </div>
      </div>
    </div>
  );
}
