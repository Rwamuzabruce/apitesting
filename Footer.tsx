import { Link } from "react-router-dom";
import { Clapperboard, Github, Twitter, Mail, Globe } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-900 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center space-x-2 group mb-6">
              <div className="p-2 bg-emerald-500 rounded-lg group-hover:bg-emerald-400 transition-colors">
                <Clapperboard className="w-6 h-6 text-zinc-950" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">CMDB</span>
            </Link>
            <p className="text-zinc-400 text-sm leading-relaxed mb-6">
              The ultimate movie database API for developers. Build amazing movie applications with our high-speed, reliable data service.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="p-2 bg-zinc-900 rounded-lg text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800 transition-all">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-zinc-900 rounded-lg text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800 transition-all">
                <Github className="w-4 h-4" />
              </a>
              <a href="mailto:support@cmdb.com" className="p-2 bg-zinc-900 rounded-lg text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800 transition-all">
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-white font-bold mb-6 text-sm uppercase tracking-widest">Product</h3>
            <ul className="space-y-4">
              <li><Link to="/explorer" className="text-zinc-400 hover:text-emerald-400 text-sm transition-colors">Explorer</Link></li>
              <li><Link to="/pricing" className="text-zinc-400 hover:text-emerald-400 text-sm transition-colors">Pricing</Link></li>
              <li><Link to="/documentation" className="text-zinc-400 hover:text-emerald-400 text-sm transition-colors">Documentation</Link></li>
              <li><a href="#" className="text-zinc-400 hover:text-emerald-400 text-sm transition-colors">API Status</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold mb-6 text-sm uppercase tracking-widest">Resources</h3>
            <ul className="space-y-4">
              <li><Link to="/documentation#getting-started" className="text-zinc-400 hover:text-emerald-400 text-sm transition-colors">Getting Started</Link></li>
              <li><Link to="/documentation#endpoints" className="text-zinc-400 hover:text-emerald-400 text-sm transition-colors">Endpoints</Link></li>
              <li><Link to="/documentation#sdks" className="text-zinc-400 hover:text-emerald-400 text-sm transition-colors">SDKs</Link></li>
              <li><Link to="/contact" className="text-zinc-400 hover:text-emerald-400 text-sm transition-colors">Support</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold mb-6 text-sm uppercase tracking-widest">Company</h3>
            <ul className="space-y-4">
              <li><Link to="/contact" className="text-zinc-400 hover:text-emerald-400 text-sm transition-colors">Contact Us</Link></li>
              <li><a href="#" className="text-zinc-400 hover:text-emerald-400 text-sm transition-colors">About</a></li>
              <li><a href="#" className="text-zinc-400 hover:text-emerald-400 text-sm transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-zinc-400 hover:text-emerald-400 text-sm transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-zinc-900 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-zinc-500 text-xs">
            &copy; {new Date().getFullYear()} CulloMoviesDB (CMDB). All rights reserved.
          </p>
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2 text-zinc-500 text-xs">
              <Globe className="w-3 h-3" />
              <span>English (US)</span>
            </div>
            <div className="flex items-center space-x-2 text-zinc-500 text-xs">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>All Systems Operational</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
