import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { Clapperboard, Database, Code, Zap, Shield, Globe, Info, ChevronRight, List, Film, Tv, AlertCircle, ArrowRight } from "lucide-react";

export default function LandingPage() {
  const baseUrl = window.location.origin + "/api/v1";
  const [stats, setStats] = useState({ movies: 0, series: 0 });

  useEffect(() => {
    fetch("/api/internal/stats")
      .then(res => res.json())
      .then(data => {
        if (data && typeof data.movies === 'number' && typeof data.series === 'number') {
          setStats(data);
        }
      })
      .catch(err => console.error("Failed to fetch stats", err));
  }, []);

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center pt-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.1),transparent_70%)]" />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 text-center px-4 max-w-6xl mx-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="inline-flex items-center px-4 py-1.5 bg-emerald-500/10 text-emerald-500 text-[10px] font-bold rounded-full border border-emerald-500/20 uppercase tracking-[0.3em] mb-8"
          >
            <Zap className="w-3 h-3 mr-2" />
            The Ultimate Movie API
          </motion.div>
          
          <h1 className="text-[12vw] sm:text-[10vw] lg:text-[120px] font-black text-white leading-[0.85] tracking-[-0.04em] uppercase mb-8">
            Cullo<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-emerald-400 to-emerald-600">MoviesDB</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto mb-12 leading-relaxed font-medium">
            Access a massive database of <span className="text-white font-bold">{(stats.movies || 0).toLocaleString()} movies</span> and <span className="text-white font-bold">{(stats.series || 0).toLocaleString()} series</span>. 
            Built for speed, reliability, and ease of integration.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link 
              to="/auth"
              className="group relative px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black rounded-2xl transition-all shadow-2xl shadow-emerald-500/20 overflow-hidden"
            >
              <div className="relative z-10 flex items-center gap-2">
                GET STARTED NOW
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
            
            <Link 
              to="/explorer"
              className="px-8 py-4 bg-zinc-900 hover:bg-zinc-800 text-white font-bold rounded-2xl border border-zinc-800 transition-all flex items-center gap-2"
            >
              EXPLORE DATABASE
            </Link>
          </div>
        </motion.div>
        
        {/* Decorative elements */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent" />
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-zinc-950 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Database className="w-6 h-6 text-emerald-500" />}
              title={`${(stats.movies || 0).toLocaleString()}+ Movies`}
              description="Access thousands of movies and series with detailed metadata, posters, and ratings."
            />
            <FeatureCard 
              icon={<Zap className="w-6 h-6 text-emerald-500" />}
              title="Ultra-Fast Response"
              description="Global edge network ensures your API requests are served with minimal latency."
            />
            <FeatureCard 
              icon={<Code className="w-6 h-6 text-emerald-500" />}
              title="Easy Integration"
              description="Simple REST API that works with any language or framework. Just one header to get started."
            />
          </div>
        </div>
      </section>

      {/* Documentation Section */}
      <section id="docs" className="py-24 bg-zinc-900/50 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">API Documentation</h2>
            <p className="text-lg text-zinc-400 max-w-3xl">
              Everything you need to know to integrate CMDB into your application. 
              Our API is RESTful and returns JSON-formatted responses.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Left Column: Endpoints & Auth */}
            <div className="lg:col-span-2 space-y-12">
              {/* Base URL & Auth */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white flex items-center">
                  <Globe className="w-6 h-6 mr-3 text-emerald-500" />
                  Base URL & Authentication
                </h3>
                <div className="bg-zinc-950 rounded-xl p-6 border border-zinc-800">
                  <p className="text-zinc-400 mb-4">All API requests should be made to the following base URL:</p>
                  <div className="bg-zinc-900 px-4 py-3 rounded-lg font-mono text-emerald-400 mb-6 border border-zinc-800 select-all">
                    {baseUrl}
                  </div>
                  <p className="text-zinc-400 mb-4">
                    <span className="text-white font-bold">CORS Support:</span> Our API is fully CORS-enabled, allowing you to build client-side applications without proxy servers.
                  </p>
                  <p className="text-zinc-400 mb-4">Authenticate your requests by including your API key in the <code className="text-emerald-500">x-api-key</code> header or as a query parameter <code className="text-emerald-500">api_key</code>.</p>
                  <div className="bg-zinc-900 p-4 rounded-lg border border-zinc-800 font-mono text-sm">
                    <p className="text-zinc-500 mb-2">// Header Authentication</p>
                    <p className="text-zinc-300">x-api-key: your_api_key_here</p>
                    <div className="h-px bg-zinc-800 my-3" />
                    <p className="text-zinc-500 mb-2">// Query Parameter Authentication</p>
                    <p className="text-zinc-300">?api_key=your_api_key_here</p>
                  </div>
                </div>
              </div>

              {/* Endpoints */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white flex items-center">
                  <List className="w-6 h-6 mr-3 text-emerald-500" />
                  Endpoints
                </h3>
                <div className="space-y-4">
                  <EndpointCard 
                    method="GET"
                    path="/movies"
                    description="Retrieve a list of movies. Supports filtering by type (agasobanuye/icyongereza)."
                  />
                  <EndpointCard 
                    method="GET"
                    path="/series"
                    description="Retrieve a list of TV series with full season and episode data."
                  />
                </div>
              </div>

              {/* Example Response */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white flex items-center">
                  <Zap className="w-6 h-6 mr-3 text-emerald-500" />
                  Example JSON Response
                </h3>
                <div className="bg-zinc-950 rounded-xl p-6 border border-zinc-800 font-mono text-xs overflow-x-auto">
                  <pre className="text-emerald-400">
{`{
  "count": 1,
  "data": [
    {
      "id": "movie_123",
      "title": "The Matrix",
      "genre": "Action, Sci-Fi",
      "type": "icyongereza",
      "description": "A computer hacker learns from mysterious rebels...",
      "duration": 136,
      "thumbnailUrl": "https://...",
      "videoUrl": "https://...",
      "isPremium": false
    }
  ]
}`}
                  </pre>
                </div>
              </div>

              {/* Error Codes */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white flex items-center">
                  <AlertCircle className="w-6 h-6 mr-3 text-emerald-500" />
                  Error Codes
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800">
                    <span className="text-red-400 font-bold">401 Unauthorized</span>
                    <p className="text-zinc-500 text-xs mt-1">API key is missing from headers or query params.</p>
                  </div>
                  <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800">
                    <span className="text-red-400 font-bold">403 Forbidden</span>
                    <p className="text-zinc-500 text-xs mt-1">The provided API key is invalid or has been revoked.</p>
                  </div>
                  <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800">
                    <span className="text-red-400 font-bold">429 Too Many Requests</span>
                    <p className="text-zinc-500 text-xs mt-1">Rate limit exceeded. Please slow down your requests.</p>
                  </div>
                  <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800">
                    <span className="text-red-400 font-bold">500 Internal Server Error</span>
                    <p className="text-zinc-500 text-xs mt-1">Something went wrong on our end. Try again later.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Code Samples */}
            <div className="space-y-8">
              <div className="sticky top-24">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                  <Code className="w-5 h-5 mr-3 text-emerald-500" />
                  Code Samples
                </h3>
                
                <div className="space-y-6">
                  <div className="bg-zinc-950 rounded-2xl p-6 border border-zinc-800 shadow-2xl font-mono text-sm">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-zinc-500 text-xs uppercase">JavaScript / Fetch</span>
                      <div className="flex space-x-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/20" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/20" />
                      </div>
                    </div>
                    <pre className="text-emerald-400 overflow-x-auto">
                      <code>{`// Get all movies
const res = await fetch('${baseUrl}/movies', {
  headers: {
    'x-api-key': 'YOUR_KEY'
  }
});

const { data } = await res.json();`}</code>
                    </pre>
                  </div>

                  <div className="bg-zinc-950 rounded-2xl p-6 border border-zinc-800 shadow-2xl font-mono text-sm">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-zinc-500 text-xs uppercase">PHP / cURL</span>
                    </div>
                    <pre className="text-emerald-400 overflow-x-auto">
                      <code>{`<?php
$url = "${baseUrl}/movies";
$apiKey = "YOUR_KEY";

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "x-api-key: $apiKey"
]);

$response = curl_exec($ch);
$data = json_decode($response, true);
$movies = $data['data'];
?>`}</code>
                    </pre>
                  </div>

                  <div className="bg-zinc-950 rounded-2xl p-6 border border-zinc-800 shadow-2xl font-mono text-sm">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-zinc-500 text-xs uppercase">Python / Requests</span>
                    </div>
                    <pre className="text-emerald-400 overflow-x-auto">
                      <code>{`import requests

url = "${baseUrl}/movies"
headers = {"x-api-key": "YOUR_KEY"}

response = requests.get(url, headers=headers)
movies = response.json()["data"]`}</code>
                    </pre>
                  </div>

                  <div className="p-6 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                    <h4 className="text-white font-bold mb-2 flex items-center">
                      <Shield className="w-4 h-4 mr-2 text-emerald-500" />
                      CORS Enabled
                    </h4>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      Our API supports Cross-Origin Resource Sharing (CORS), allowing you to call the API directly from your client-side web applications.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 bg-zinc-900/50 rounded-2xl border border-zinc-800 hover:border-emerald-500/50 transition-all group">
      <div className="mb-4 p-3 bg-zinc-950 rounded-xl w-fit group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-zinc-400 leading-relaxed">{description}</p>
    </div>
  );
}

function EndpointCard({ method, path, description }: { method: string, path: string, description: string }) {
  return (
    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex items-center gap-4 group hover:border-zinc-700 transition-colors">
      <span className={cn(
        "px-3 py-1 rounded-md text-xs font-bold",
        method === "GET" ? "bg-emerald-500/10 text-emerald-500" : "bg-blue-500/10 text-blue-500"
      )}>
        {method}
      </span>
      <div className="flex-1">
        <p className="text-zinc-100 font-mono text-sm group-hover:text-emerald-400 transition-colors">{path}</p>
        <p className="text-zinc-500 text-xs mt-0.5">{description}</p>
      </div>
      <ChevronRight className="w-4 h-4 text-zinc-700 group-hover:text-zinc-400 transition-all" />
    </div>
  );
}

function FieldItem({ name, type, description }: { name: string, type: string, description?: string }) {
  return (
    <li className="flex items-start justify-between text-sm">
      <div className="flex flex-col">
        <span className="text-zinc-100 font-mono text-xs">{name}</span>
        {description && <span className="text-zinc-500 text-[11px]">{description}</span>}
      </div>
      <span className="text-zinc-600 text-[10px] font-mono uppercase mt-1">{type}</span>
    </li>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
