import React, { useEffect, useState } from 'react';
import { useAuth, api } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { Award, Star, Clock, Activity, Trophy, Search, ChevronRight, Sparkles } from 'lucide-react';

const Leaderboard = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await api.get('/leaderboard');
        setBoard(res.data || []);
      } catch (err) {
        console.error('Failed to load leaderboard lists:', err);
      } finally {
        // Delay for loading effect
        setTimeout(() => {
          setLoading(false);
        }, 500);
      }
    };
    fetchLeaderboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 pb-12">
        <div className="h-16 bg-white/[0.03] border border-white/[0.04] rounded-2xl animate-pulse w-1/3" />
        <div className="flex gap-6 max-w-2xl mx-auto items-end justify-center h-44">
          <div className="flex-1 bg-white/[0.03] border border-white/[0.04] h-28 rounded-t-2xl animate-pulse" />
          <div className="flex-1 bg-white/[0.03] border border-white/[0.04] h-36 rounded-t-3xl animate-pulse" />
          <div className="flex-1 bg-white/[0.03] border border-white/[0.04] h-24 rounded-t-2xl animate-pulse" />
        </div>
        <div className="h-64 bg-white/[0.03] border border-white/[0.04] rounded-3xl animate-pulse" />
      </div>
    );
  }

  const itemsPerPage = 8;

  const top3 = board.slice(0, 3);
  const hasPodium = top3.length > 0;

  // Filter list based on search query
  const filteredBoard = board.filter(item => 
    item.userId?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredBoard.length / itemsPerPage);
  const paginatedBoard = filteredBoard.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-12 pb-12">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/[0.04] pb-6">
        <div>
          <div className="flex items-center gap-2 text-brand-primary text-xs font-bold tracking-widest uppercase mb-1">
            <Trophy className="w-3.5 h-3.5" /> Performance Rankings
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Global Leaderboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">Study consistency rankings across the platform. Gain badges and climb the ranks!</p>
        </div>

        {/* Search input bar */}
        <div className="relative max-w-xs w-full self-start md:self-auto">
          <Search className="absolute left-3.5 top-3 text-slate-400 w-4 h-4 opacity-70" />
          <input
            type="text"
            placeholder="Search student..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border focus:outline-none focus:border-brand-primary transition-all ${
              theme === 'dark' ? 'bg-white/[0.02] border-white/5 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
        </div>
      </div>

      {/* Visual Podium for Top 3 */}
      {hasPodium && searchQuery === '' && (
        <div className="flex flex-col md:flex-row items-end justify-center gap-6 max-w-2xl mx-auto border-b border-white/[0.04] pb-10">
          
          {/* Silver Medal - Rank 2 */}
          {top3[1] && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="flex-1 flex flex-col items-center order-2 md:order-1 w-full"
            >
              <div className="w-12 h-12 rounded-full bg-slate-300 border-4 border-slate-400 flex items-center justify-center text-slate-800 font-extrabold text-lg shadow-lg mb-3 relative shrink-0">
                2
                <Award className="absolute -top-1 -right-1 text-slate-500 w-4 h-4" />
              </div>
              <div className={`w-full p-5 rounded-t-2xl border text-center flex flex-col justify-between ${
                theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
              }`} style={{ height: '140px' }}>
                <div className="space-y-1">
                  <h4 className="font-extrabold text-sm truncate text-slate-200">{top3[1].userId?.name}</h4>
                  <p className="text-[10px] text-slate-400 font-semibold truncate">{top3[1].userId?.email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-brand-primary font-bold">{top3[1].studyHours} hrs</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{Math.round(top3[1].focusScore)}% focus</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Gold Medal - Rank 1 */}
          {top3[0] && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="flex-1 flex flex-col items-center order-1 md:order-2 z-10 w-full"
            >
              <div className="w-14 h-14 rounded-full bg-yellow-400 border-4 border-yellow-500 flex items-center justify-center text-yellow-950 font-black text-xl shadow-lg mb-3 relative shrink-0 pulse-glow-orange">
                1
                <Trophy className="absolute -top-1.5 -right-1 text-yellow-600 w-5 h-5" />
              </div>
              <div className={`w-full p-6 rounded-t-3xl border border-brand-primary/20 text-center flex flex-col justify-between ${
                theme === 'dark' ? 'bg-[#1E1E1E]/80' : 'bg-white shadow-lg'
              }`} style={{ height: '170px' }}>
                <div className="space-y-1">
                  <h4 className="font-black text-base truncate text-brand-primary flex items-center justify-center gap-1">
                    <Sparkles className="w-4 h-4 text-yellow-500 shrink-0" /> {top3[0].userId?.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-semibold truncate">{top3[0].userId?.email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-black text-yellow-500 flex items-center justify-center gap-1">
                    <Star fill="currentColor" className="w-3.5 h-3.5 shrink-0" /> {top3[0].studyHours} hrs
                  </p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{Math.round(top3[0].focusScore)}% focus</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Bronze Medal - Rank 3 */}
          {top3[2] && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="flex-1 flex flex-col items-center order-3 w-full"
            >
              <div className="w-12 h-12 rounded-full bg-amber-600 border-4 border-amber-700 flex items-center justify-center text-amber-100 font-extrabold text-lg shadow-lg mb-3 relative shrink-0">
                3
                <Award className="absolute -top-1 -right-1 text-amber-800 w-4 h-4" />
              </div>
              <div className={`w-full p-5 rounded-t-2xl border text-center flex flex-col justify-between ${
                theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
              }`} style={{ height: '120px' }}>
                <div className="space-y-1">
                  <h4 className="font-extrabold text-sm truncate text-slate-200">{top3[2].userId?.name}</h4>
                  <p className="text-[10px] text-slate-400 font-semibold truncate">{top3[2].userId?.email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-brand-primary font-bold">{top3[2].studyHours} hrs</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{Math.round(top3[2].focusScore)}% focus</p>
                </div>
              </div>
            </motion.div>
          )}

        </div>
      )}

      {/* Main Board Table */}
      <div className={`p-6 rounded-[28px] border overflow-hidden ${
        theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        {filteredBoard.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs font-semibold">
            Leaderboard rankings are empty or no matches found. Log study session hours to rank up!
          </div>
        ) : (
          <>
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto pr-1">
              <table className="w-full text-left text-xs border-separate border-spacing-y-2">
                <thead>
                  <tr className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="pb-2 w-16 text-center sticky top-0 bg-[#0B1224] z-10">Rank</th>
                    <th className="pb-2 sticky top-0 bg-[#0B1224] z-10">Student Name</th>
                    <th className="pb-2 sticky top-0 bg-[#0B1224] z-10"><Clock className="inline w-3.5 h-3.5 mr-1 align-text-bottom" /> Study Hours</th>
                    <th className="pb-2 sticky top-0 bg-[#0B1224] z-10"><Activity className="inline w-3.5 h-3.5 mr-1 align-text-bottom" /> Focus Index</th>
                    <th className="pb-2 pl-4 sticky top-0 bg-[#0B1224] z-10">Badges Earned</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedBoard.map((item, idx) => {
                    const globalIdx = (currentPage - 1) * itemsPerPage + idx;
                    const isCurrentUser = user._id === item.userId?._id;
                    return (
                      <tr
                        key={item._id}
                        className={`hover:bg-white/[0.04] transition duration-150 group ${
                          isCurrentUser ? 'font-bold' : ''
                        }`}
                      >
                        <td className={`py-3 font-black text-center text-sm text-slate-400 border-y border-l border-white/[0.04] rounded-l-xl ${
                          isCurrentUser ? 'bg-brand-primary/[0.05] group-hover:bg-brand-primary/[0.08]' : 'bg-white/[0.01] group-hover:bg-white/[0.02]'
                        }`}>
                          {globalIdx + 1}
                        </td>
                        <td className={`py-3 font-semibold text-sm text-slate-200 border-y border-white/[0.04] ${
                          isCurrentUser ? 'bg-brand-primary/[0.05] group-hover:bg-brand-primary/[0.08]' : 'bg-white/[0.01] group-hover:bg-white/[0.02]'
                        }`}>
                          <div className="flex items-center gap-2">
                            {item.userId?.name}
                            {isCurrentUser && (
                              <span className="bg-brand-primary/10 text-brand-primary border border-brand-primary/20 text-[9px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                You
                              </span>
                            )}
                          </div>
                        </td>
                        <td className={`py-3 font-semibold text-sm text-brand-primary border-y border-white/[0.04] ${
                          isCurrentUser ? 'bg-brand-primary/[0.05] group-hover:bg-brand-primary/[0.08]' : 'bg-white/[0.01] group-hover:bg-white/[0.02]'
                        }`}>
                          {item.studyHours} hrs
                        </td>
                        <td className={`py-3 font-semibold text-sm text-slate-300 border-y border-white/[0.04] ${
                          isCurrentUser ? 'bg-brand-primary/[0.05] group-hover:bg-brand-primary/[0.08]' : 'bg-white/[0.01] group-hover:bg-white/[0.02]'
                        }`}>
                          {Math.round(item.focusScore)}%
                        </td>
                        <td className={`py-3 pl-4 border-y border-r border-white/[0.04] rounded-r-xl ${
                          isCurrentUser ? 'bg-brand-primary/[0.05] group-hover:bg-brand-primary/[0.08]' : 'bg-white/[0.01] group-hover:bg-white/[0.02]'
                        }`}>
                          <div className="flex flex-wrap gap-1.5">
                            {item.badges.map((badge, bidx) => (
                              <span
                                key={bidx}
                                className="bg-brand-primary/5 text-brand-primary border border-brand-primary/10 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider shrink-0"
                              >
                                {badge}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t border-white/[0.04] mt-4">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  Page {currentPage} of {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                      currentPage === 1
                        ? 'opacity-40 cursor-not-allowed border-white/5 text-slate-500'
                        : 'border-white/10 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    Prev
                  </button>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                      currentPage === totalPages
                        ? 'opacity-40 cursor-not-allowed border-white/5 text-slate-500'
                        : 'border-white/10 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
