'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import PostCard from '@/components/PostCard';

export default function FeedPage() {
  const { status } = useSession();
  const router = useRouter();
  
  // State for Infinite Scroll
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  // 1. Fetch Posts Function (Handles Pagination)
  async function loadPosts(pageNum) {
    if (loading) return; // Prevent double fetching
    setLoading(true);

    try {
      // We now ask for specific pages (e.g., page 1, limit 5)
      const res = await fetch(`/api/posts?page=${pageNum}&limit=5`);
      const data = await res.json();
      
      if (data.success) {
        setPosts((prev) => {
            // Safety check: Prevent duplicate posts from appearing in React Strict Mode
            const newPosts = data.data.filter(p => !prev.some(existing => existing._id === p._id));
            return [...prev, ...newPosts];
        });
        setHasMore(data.hasMore);
      }
    } catch (error) {
      console.error("Failed to load feed:", error);
    } finally {
      setLoading(false);
    }
  }

  // 2. Initial Load & Auth Check
  useEffect(() => {
    if (status === 'unauthenticated') {
        router.push('/login');
    } else if (status === 'authenticated') {
        // Load the first page immediately
        loadPosts(1);
    }
  }, [status]);

  // 3. Scroll Listener (The "Infinite" part)
  useEffect(() => {
    const handleScroll = () => {
      // If user scrolls near the bottom of the page...
      if (
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 500 &&
        hasMore &&
        !loading
      ) {
        // Increase page number (this triggers the effect below)
        setPage((prev) => prev + 1);
      }
    };

    window.addEventListener('scroll', handleScroll);
    // Cleanup listener when leaving page
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, loading]);

  // 4. Trigger fetch when 'page' state changes
  useEffect(() => {
    if (page > 1) {
        loadPosts(page);
    }
  }, [page]);

  // Loading state for the very first load
  if (status === 'loading') {
    return <div className="text-center mt-10 text-purple-600">Loading your feed...</div>;
  }

  return (
    // New Styling: Gradient Background
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-10">
      <div className="max-w-md mx-auto px-4">
        
        {/* Header Title */}
        <h1 className="text-3xl font-extrabold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-pink-500 drop-shadow-sm">
          Your Feed
        </h1>
        
        {/* Posts List */}
        <div className="space-y-8">
          {posts.map((post) => (
            <div key={post._id} className="transform transition duration-500 hover:scale-[1.01]">
                <PostCard post={post} />
            </div>
          ))}
        </div>

        {/* Bottom Loading Spinner */}
        {loading && (
            <div className="text-center py-6">
                <div className="inline-block w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
            </div>
        )}

        {/* End of Feed Message */}
        {!hasMore && posts.length > 0 && (
            <div className="text-center py-10 text-gray-400 text-sm">
                You're all caught up! 🎉
            </div>
        )}

        {/* Empty State */}
        {!loading && posts.length === 0 && (
          <div className="text-center text-gray-500 mt-10">
              No posts yet. <a href="/create" className="text-blue-500 underline font-bold">Create one?</a>
          </div>
        )}

      </div>
    </div>
  );
}