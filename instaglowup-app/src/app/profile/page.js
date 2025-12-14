'use client';

import { useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import ImageUpload from '@/components/ImageUpload';

export default function ProfilePage() {
  const { data: session } = useSession();
  const [posts, setPosts] = useState([]);
  const [userImage, setUserImage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  
  // 1. NEW: State for Stats
  const [stats, setStats] = useState({ followers: 0, following: 0 });

  useEffect(() => {
    if (session?.user?.id) {
      setUserImage(session.user.image || '');
      fetchPosts(session.user.id);
      fetchStats(session.user.id); // <--- Fetch the numbers!
    }
  }, [session]);

  async function fetchPosts(userId) {
    try {
      const res = await fetch(`/api/posts?userId=${userId}`);
      const data = await res.json();
      if (data.success) setPosts(data.data);
    } catch (e) { console.error(e); }
  }

  // 2. NEW: Fetch Function
  async function fetchStats(userId) {
    try {
      const res = await fetch(`/api/users/stats?userId=${userId}`);
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (e) { console.error("Stats error", e); }
  }

  // ... (Keep handleDeletePost and handleProfilePicUpdate exactly as they were) ...
  async function handleDeletePost(postId) {
    if (!confirm("Delete this post?")) return;
    const res = await fetch(`/api/posts?id=${postId}`, { method: 'DELETE' });
    if (await res.json().then(d => d.success)) setPosts(p => p.filter(x => x._id !== postId));
  }

  async function handleProfilePicUpdate(url) {
    await fetch('/api/users/update', { method: 'PUT', body: JSON.stringify({ image: url }) });
    setUserImage(url);
    setIsEditing(false);
  }

  if (!session) return <div className="p-10 text-center">Please log in.</div>;

  return (
    <div className="min-h-screen bg-white md:bg-gray-50 pb-20">
      <div className="max-w-2xl mx-auto md:py-8">
        
        {/* HEADER */}
        <div className="flex flex-col items-center mb-8 bg-white p-6 md:rounded-3xl md:shadow-lg md:border border-purple-50 relative">
            
            {/* Profile Image (Keep your existing code here) */}
            <div className="relative w-24 h-24 mb-4 group">
                <div className="absolute inset-0 bg-gradient-to-tr from-purple-500 to-pink-500 rounded-full blur opacity-40 animate-pulse"></div>
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-sm bg-gray-100">
                    {userImage ? (
                        <Image src={userImage} alt="Profile" fill className="object-cover" unoptimized={true} />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl">👤</div>
                    )}
                </div>
                <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className="absolute bottom-0 right-0 bg-black text-white p-1.5 rounded-full border-2 border-white text-xs hover:scale-110 transition shadow-md z-10"
                >
                    📷
                </button>
            </div>

            {/* Editing Popup (Keep existing) */}
            {isEditing && (
                <div className="absolute z-20 top-28 bg-white p-4 rounded-xl shadow-2xl border border-purple-100 animate-bounce-in">
                    <ImageUpload onUpload={handleProfilePicUpdate} />
                    <button onClick={() => setIsEditing(false)} className="text-xs text-red-500 mt-2 w-full text-center">Cancel</button>
                </div>
            )}

            <h1 className="text-xl font-bold text-gray-900">{session.user.name || "Insta User"}</h1>
            <p className="text-gray-400 text-sm mb-4">{session.user.email}</p>

            {/* 3. UPDATED STATS ROW */}
            <div className="flex gap-12 text-center w-full justify-center border-t pt-4 mt-2">
                <div>
                    <span className="block font-bold text-lg text-gray-800">{posts.length}</span>
                    <span className="text-xs text-gray-500 tracking-wide uppercase">Posts</span>
                </div>
                <div>
                    {/* HERE IS THE FIX: stats.followers instead of 0 */}
                    <span className="block font-bold text-lg text-gray-800">{stats.followers}</span>
                    <span className="text-xs text-gray-500 tracking-wide uppercase">Followers</span>
                </div>
                <div>
                    {/* HERE IS THE FIX: stats.following instead of 0 */}
                    <span className="block font-bold text-lg text-gray-800">{stats.following}</span>
                    <span className="text-xs text-gray-500 tracking-wide uppercase">Following</span>
                </div>
            </div>
        </div>

        {/* POSTS GRID (Keep existing code) */}
        <div className="grid grid-cols-3 gap-1 md:gap-4 md:px-0">
          {posts.map((post) => (
            <div key={post._id} className="aspect-square relative group bg-gray-100 overflow-hidden md:rounded-xl">
              <Image 
                src={post.imageUrl} 
                alt={post.caption} 
                fill 
                className="object-cover transition duration-500 group-hover:scale-110"
                unoptimized={true}
              />
              <button 
                  onClick={(e) => { e.stopPropagation(); handleDeletePost(post._id); }}
                  className="absolute top-2 right-2 bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-20 hover:bg-red-700"
              >
                  🗑️
              </button>
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white font-bold transition-opacity pointer-events-none z-10">
                 ❤️ {post.likes || 0}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}