/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Youtube, 
  TrendingUp, 
  Users, 
  Calendar, 
  BarChart3, 
  Zap, 
  ChevronRight, 
  LogOut, 
  Loader2,
  CheckCircle2,
  AlertCircle,
  Play,
  Eye,
  ThumbsUp,
  MessageSquare,
  Target,
  Rocket
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { analyzeChannelData, type ChannelAnalysis } from './services/geminiService';
import { cn } from './lib/utils';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [channelData, setChannelData] = useState<any>(null);
  const [videoData, setVideoData] = useState<any[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [analysis, setAnalysis] = useState<ChannelAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    checkAuthStatus();
    
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        setIsAuthenticated(true);
        fetchData();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const checkAuthStatus = async () => {
    try {
      const res = await fetch('/api/auth/status');
      const data = await res.json();
      setIsAuthenticated(data.isAuthenticated);
      if (data.isAuthenticated) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
      setIsAuthenticated(false);
    }
  };

  const handleConnect = async () => {
    try {
      const res = await fetch('/api/auth/url');
      const { url } = await res.json();
      window.open(url, 'youtube_oauth', 'width=600,height=700');
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setIsAuthenticated(false);
    setChannelData(null);
    setVideoData([]);
    setAnalyticsData(null);
    setAnalysis(null);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [channelRes, videosRes, analyticsRes] = await Promise.all([
        fetch('/api/youtube/channel'),
        fetch('/api/youtube/videos'),
        fetch('/api/youtube/analytics')
      ]);

      const channel = await channelRes.json();
      const videos = await videosRes.json();
      const analytics = await analyticsRes.json();

      setChannelData(channel);
      setVideoData(videos);
      setAnalyticsData(analytics);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const runAnalysis = async () => {
    if (!channelData || !videoData || !analyticsData) return;
    setAnalyzing(true);
    try {
      const result = await analyzeChannelData(channelData, videoData, analyticsData);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const chartData = analyticsData?.rows?.map((row: any) => ({
    date: row[0],
    views: parseInt(row[1]),
    watchTime: parseFloat(row[2]),
    subs: parseInt(row[4])
  })) || [];

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 font-sans selection:bg-red-500/30">
      {/* Navigation */}
      <nav className="border-b border-white/5 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-red-600/20">
              <Youtube className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">Strategist<span className="text-red-500">Pro</span></span>
          </div>
          
          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              {channelData && (
                <div className="flex items-center gap-3 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
                  <img 
                    src={channelData.snippet?.thumbnails?.default?.url} 
                    alt="Channel" 
                    className="w-6 h-6 rounded-full"
                    referrerPolicy="no-referrer"
                  />
                  <span className="text-sm font-medium">{channelData.snippet?.title}</span>
                </div>
              )}
              <button 
                onClick={handleLogout}
                className="p-2 hover:bg-white/5 rounded-full transition-colors text-zinc-400 hover:text-white"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button 
              onClick={handleConnect}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full text-sm font-semibold transition-all shadow-lg shadow-red-600/20 active:scale-95"
            >
              Connect Channel
            </button>
          )}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {!isAuthenticated ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl"
            >
              <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tighter leading-tight">
                Master Your <span className="text-red-600">YouTube</span> Growth Strategy
              </h1>
              <p className="text-zinc-400 text-lg mb-10 leading-relaxed">
                Connect your channel to unlock pro-level diagnostics, AI-powered content strategies, 
                and actionable insights to maximize your reach and revenue.
              </p>
              <button 
                onClick={handleConnect}
                className="group relative inline-flex items-center gap-3 bg-white text-black px-8 py-4 rounded-full font-bold text-lg transition-all hover:pr-10 active:scale-95"
              >
                Get Started Now
                <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </button>
              
              <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
                {[
                  { icon: BarChart3, title: "Deep Analytics", desc: "Understand retention and engagement like never before." },
                  { icon: Zap, title: "AI Strategy", desc: "Custom content plans generated by advanced Gemini models." },
                  { icon: TrendingUp, title: "Revenue Growth", desc: "Identify the most profitable formats for your niche." }
                ].map((feature, i) => (
                  <div key={i} className="p-6 bg-white/5 rounded-2xl border border-white/10">
                    <feature.icon className="w-8 h-8 text-red-500 mb-4" />
                    <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                    <p className="text-zinc-500 text-sm leading-relaxed">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="space-y-8">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-10 h-10 text-red-600 animate-spin" />
                <p className="text-zinc-400 animate-pulse">Fetching channel data...</p>
              </div>
            ) : (
              <>
                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {[
                    { label: "Total Subscribers", value: channelData?.statistics?.subscriberCount, icon: Users, color: "text-blue-500" },
                    { label: "Total Views", value: channelData?.statistics?.viewCount, icon: Eye, color: "text-red-500" },
                    { label: "Total Videos", value: channelData?.statistics?.videoCount, icon: Play, color: "text-emerald-500" },
                    { label: "30d Growth", value: `+${chartData.reduce((acc: number, curr: any) => acc + curr.subs, 0)}`, icon: TrendingUp, color: "text-amber-500" }
                  ].map((stat, i) => (
                    <div key={i} className="bg-zinc-900/50 p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                      <div className="flex items-center justify-between mb-4">
                        <stat.icon className={cn("w-5 h-5", stat.color)} />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Overview</span>
                      </div>
                      <div className="text-2xl font-bold mb-1">
                        {parseInt(stat.value as string).toLocaleString()}
                      </div>
                      <div className="text-xs text-zinc-500 font-medium">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-zinc-900/50 p-8 rounded-3xl border border-white/5">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h2 className="text-xl font-bold">Views Performance</h2>
                        <p className="text-sm text-zinc-500">Last 30 days daily views</p>
                      </div>
                      <div className="flex gap-2">
                        <div className="px-3 py-1 bg-red-500/10 text-red-500 rounded-full text-[10px] font-bold uppercase tracking-wider border border-red-500/20">
                          Live Data
                        </div>
                      </div>
                    </div>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                          <XAxis 
                            dataKey="date" 
                            stroke="#52525b" 
                            fontSize={10} 
                            tickLine={false} 
                            axisLine={false}
                            tickFormatter={(val) => val.split('-').slice(1).join('/')}
                          />
                          <YAxis 
                            stroke="#52525b" 
                            fontSize={10} 
                            tickLine={false} 
                            axisLine={false}
                            tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val}
                          />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #ffffff10', borderRadius: '12px' }}
                            itemStyle={{ color: '#fff' }}
                          />
                          <Area type="monotone" dataKey="views" stroke="#dc2626" fillOpacity={1} fill="url(#colorViews)" strokeWidth={2} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-zinc-900/50 p-8 rounded-3xl border border-white/5 flex flex-col">
                    <h2 className="text-xl font-bold mb-6">Top Content</h2>
                    <div className="space-y-4 flex-1 overflow-y-auto pr-2">
                      {videoData.map((video, i) => (
                        <div key={i} className="flex gap-4 group cursor-pointer">
                          <div className="relative flex-shrink-0">
                            <img 
                              src={video.snippet?.thumbnails?.default?.url} 
                              alt={video.snippet?.title} 
                              className="w-24 h-14 object-cover rounded-lg"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                              <Play className="w-4 h-4 text-white fill-white" />
                            </div>
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-medium line-clamp-2 leading-snug group-hover:text-red-500 transition-colors">
                              {video.snippet?.title}
                            </h4>
                            <div className="flex items-center gap-3 mt-1 text-[10px] text-zinc-500 font-bold uppercase tracking-wider">
                              <span className="flex items-center gap-1">
                                <Eye className="w-3 h-3" /> {parseInt(video.statistics?.viewCount).toLocaleString()}
                              </span>
                              <span className="flex items-center gap-1">
                                <ThumbsUp className="w-3 h-3" /> {parseInt(video.statistics?.likeCount).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button 
                      onClick={runAnalysis}
                      disabled={analyzing}
                      className="mt-8 w-full bg-white text-black py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {analyzing ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Analyzing Channel...
                        </>
                      ) : (
                        <>
                          <Zap className="w-5 h-5 fill-black" />
                          Generate AI Report
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* AI Analysis Section */}
                <AnimatePresence>
                  {analysis && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-8 pb-20"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-px flex-1 bg-white/5"></div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-red-600/10 border border-red-600/20 rounded-full">
                          <Rocket className="w-4 h-4 text-red-500" />
                          <span className="text-xs font-bold uppercase tracking-widest text-red-500">Diagnostic Report</span>
                        </div>
                        <div className="h-px flex-1 bg-white/5"></div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Performance Review */}
                        <div className="bg-zinc-900/50 p-8 rounded-3xl border border-white/5">
                          <div className="flex items-center gap-3 mb-6">
                            <BarChart3 className="w-6 h-6 text-blue-500" />
                            <h3 className="text-2xl font-bold">Performance Review</h3>
                          </div>
                          <p className="text-zinc-400 leading-relaxed">
                            {analysis.performanceReview}
                          </p>
                        </div>

                        {/* Actionable Steps */}
                        <div className="bg-zinc-900/50 p-8 rounded-3xl border border-white/5">
                          <div className="flex items-center gap-3 mb-6">
                            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                            <h3 className="text-2xl font-bold">Actionable Steps</h3>
                          </div>
                          <ul className="space-y-4">
                            {analysis.actionableSteps.map((step, i) => (
                              <li key={i} className="flex gap-3 text-zinc-400">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Content & Marketing */}
                        <div className="bg-zinc-900/50 p-8 rounded-3xl border border-white/5">
                          <div className="flex items-center gap-3 mb-6">
                            <Target className="w-6 h-6 text-amber-500" />
                            <h3 className="text-2xl font-bold">Content Strategy</h3>
                          </div>
                          <p className="text-zinc-400 leading-relaxed mb-6">
                            {analysis.contentStrategy}
                          </p>
                          <div className="pt-6 border-t border-white/5">
                            <h4 className="font-bold mb-3 flex items-center gap-2">
                              <TrendingUp className="w-4 h-4 text-amber-500" />
                              Profitable Formats
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {analysis.profitableFormats.map((format, i) => (
                                <span key={i} className="px-3 py-1 bg-white/5 rounded-lg text-xs font-medium border border-white/10">
                                  {format}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Schedule & Audience */}
                        <div className="bg-zinc-900/50 p-8 rounded-3xl border border-white/5">
                          <div className="flex items-center gap-3 mb-6">
                            <Calendar className="w-6 h-6 text-purple-500" />
                            <h3 className="text-2xl font-bold">Upload Schedule</h3>
                          </div>
                          <p className="text-zinc-400 leading-relaxed mb-6">
                            {analysis.uploadSchedule}
                          </p>
                          <div className="pt-6 border-t border-white/5">
                            <h4 className="font-bold mb-3 flex items-center gap-2">
                              <Users className="w-4 h-4 text-purple-500" />
                              Audience Insights
                            </h4>
                            <p className="text-zinc-400 text-sm leading-relaxed">
                              {analysis.audienceInsights}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-red-600 p-12 rounded-[3rem] text-center relative overflow-hidden group">
                        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-colors"></div>
                        <h2 className="text-4xl font-bold mb-4 relative z-10">Ready to scale your channel?</h2>
                        <p className="text-white/80 max-w-xl mx-auto mb-8 relative z-10">
                          Use these insights to optimize your next upload. Consistency and data-driven decisions are the keys to long-term success.
                        </p>
                        <button 
                          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                          className="bg-white text-red-600 px-8 py-4 rounded-full font-bold hover:bg-zinc-100 transition-colors relative z-10"
                        >
                          Back to Dashboard
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 bg-black/50">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 opacity-50">
            <Youtube className="w-5 h-5" />
            <span className="font-bold tracking-tight">StrategistPro</span>
          </div>
          <div className="flex gap-8 text-sm text-zinc-500">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Contact Support</a>
          </div>
          <div className="text-zinc-600 text-xs">
            © 2026 YouTube Strategist Pro. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
