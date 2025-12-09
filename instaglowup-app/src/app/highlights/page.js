'use client';

import { useState, useEffect } from 'react';
import PostCard from '@/components/PostCard';

export default function HighlightsPage() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    async function loadHighlights() {
      const res = await fetch('/api/highlights');
      const data = await res.json();
      if (data.success) {
        setPosts(data.data);
      }
    }
    loadHighlights();
  }, []);

  return (
    <div className="max-w-md mx-auto py-8 px-4">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
          Daily Top 10 🏆
        </h1>
        <p className="text-gray-500">The most loved posts from today</p>
      </div>

      <div className="space-y-6">
        {posts.length > 0 ? (
            posts.map((post, index) => (
                <div key={post._id} className="relative">
                    {/* Rank Badge */}
                    <div className="absolute -left-4 -top-4 w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center font-bold text-white shadow-lg z-10 border-2 border-white">
                        #{index + 1}
                    </div>
                    <PostCard post={post} />
                </div>
            ))
        ) : (
            <div className="text-center py-10 bg-gray-50 rounded-lg">
                <p className="text-xl">No highlights yet today!</p>
                <p className="text-gray-500">Be the first to get famous.</p>
                <a href="/create" className="inline-block mt-4 text-blue-600 font-bold">Post Now &rarr;</a>
            </div>
        )}
      </div>
    </div>
  );
}