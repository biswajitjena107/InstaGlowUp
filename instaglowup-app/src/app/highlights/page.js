'use client';

import { useState, useEffect } from 'react';
import PostCard from '@/components/PostCard';

export default function HighlightsPage() {
  const [allPosts, setAllPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all'); // Default: Show everything
  const [loading, setLoading] = useState(true);

  // Define categories with Icons
  const categories = [
    { id: 'all', label: 'All', icon: '🔥' },
    { id: 'personal', label: 'Personal', icon: '👤' },
    { id: 'family', label: 'Family', icon: '👨‍👩‍👧‍👦' },
    { id: 'nature', label: 'Nature', icon: '🌿' },
    { id: 'science', label: 'Science', icon: '🚀' },
    { id: 'techno', label: 'Tech', icon: '💻' },
    { id: 'drawing', label: 'Art', icon: '🎨' },
  ];

  useEffect(() => {
    async function loadHighlights() {
      try {
        const res = await fetch('/api/posts?limit=100'); 
        const data = await res.json();

        if (data.success) {
          // Sort ALL posts by Likes (Highest first)
          const sorted = data.data.sort((a, b) => (b.likes || 0) - (a.likes || 0));
          setAllPosts(sorted);
          setFilteredPosts(sorted.slice(0, 10)); // Default: Top 10 of All
        }
      } catch (error) {
        console.error("Failed to load highlights", error);
      } finally {
        setLoading(false);
      }
    }
    loadHighlights();
  }, []);

  // Handle Category Switch
  const handleCategoryClick = (catId) => {
    setActiveCategory(catId);
    
    if (catId === 'all') {
        // Show Top 10 Global
        setFilteredPosts(allPosts.slice(0, 10));
    } else {
        // Filter by category, then take Top 10
        const filtered = allPosts.filter(post => post.category === catId);
        setFilteredPosts(filtered.slice(0, 10));
    }
  };

  if (loading) return <div className="text-center py-20 animate-pulse">Loading Highlights...</div>;

  return (
    <div className="max-w-2xl mx-auto py-4 px-4 min-h-screen">
      
      {/* 1. INSTA-STORY NAVBAR */}
      <div className="mb-8 overflow-x-auto pb-4 scrollbar-hide">
        <div className="flex gap-4 min-w-max px-2">
            {categories.map((cat) => (
                <button
                    key={cat.id}
                    onClick={() => handleCategoryClick(cat.id)}
                    className="flex flex-col items-center gap-2 group cursor-pointer outline-none"
                >
                    {/* Circle Icon */}
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl border-2 transition-all duration-300 ${
                        activeCategory === cat.id 
                        ? 'border-purple-600 bg-purple-50 scale-110 shadow-md ring-2 ring-purple-200 ring-offset-2' 
                        : 'border-red-500 bg-white hover:bg-gray-50'
                    }`}>
                        {cat.icon}
                    </div>
                    {/* Label */}
                    <span className={`text-xs font-semibold ${
                        activeCategory === cat.id ? 'text-purple-600' : 'text-gray-600'
                    }`}>
                        {cat.label}
                    </span>
                </button>
            ))}
        </div>
      </div>

      {/* 2. HEADER */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 capitalize">
           Top 10: {activeCategory === 'all' ? 'Everything' : activeCategory}
        </h1>
        <p className="text-gray-400 text-sm">Based on daily likes</p>
      </div>

      {/* 3. POSTS GRID */}
      <div className="space-y-8">
        {filteredPosts.length > 0 ? (
            filteredPosts.map((post, index) => (
                <div key={post._id} className="relative transform hover:scale-[1.01] transition duration-300">
                    {/* Rank Badge */}
                    <div className={`absolute -left-3 -top-3 w-10 h-10 flex items-center justify-center font-bold text-white shadow-lg z-10 border-2 border-white rounded-full ${getRankColor(index)}`}>
                        #{index + 1}
                    </div>
                    <PostCard post={post} />
                </div>
            ))
        ) : (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed">
                <p className="text-xl text-gray-400">No posts in this category yet!</p>
                <a href="/create" className="text-purple-600 font-bold mt-2 inline-block">Be the first to post</a>
            </div>
        )}
      </div>
    </div>
  );
}

// Helper for Rank Colors
function getRankColor(index) {
  if (index === 0) return 'bg-yellow-400'; // Gold
  if (index === 1) return 'bg-gray-400';   // Silver
  if (index === 2) return 'bg-orange-400'; // Bronze
  return 'bg-purple-400';
}