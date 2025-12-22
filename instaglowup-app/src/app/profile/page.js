'use client';

import { useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import Image from 'next/image';
// ❌ REMOVED: import ImageUpload from '@/components/ImageUpload'; (This was causing the error)

export default function ProfilePage() {
  const { data: session } = useSession();
  const [posts, setPosts] = useState([]);
  const [userImage, setUserImage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  
  // State for Stats
  const [stats, setStats] = useState({ followers: 0, following: 0 });

  useEffect(() => {
    if (session?.user?.id) {
      setUserImage(session.user.image || '');
      fetchPosts(session.user.id);
      fetchStats(session.user.id);
    }
  }, [session]);

  async function fetchPosts(userId) {
    try {
      const res = await fetch(`/api/posts?userId=${userId}`);
      const data = await res.json();
      if (data.success) setPosts(data.data);
    } catch (e) { console.error(e); }
  }

  async function fetchStats(userId) {
    try {
      const res = await fetch(`/api/users/stats?userId=${userId}`);
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (e) { console.error("Stats error", e); }
  }

  async function handleDeletePost(postId) {
    if (!confirm("Delete this post?")) return;
    const res = await fetch(`/api/posts?id=${postId}`, { method: 'DELETE' });
    if (await res.json().then(d => d.success)) setPosts(p => p.filter(x => x._id !== postId));
  }

  // --- EXISTING UPDATE LOGIC ---
  // We reuse this! But now 'url' will be a Base64 string, not a Cloudinary URL.
  async function handleProfilePicUpdate(url) {
    await fetch('/api/users/update', { method: 'PUT', body: JSON.stringify({ image: url }) });
    setUserImage(url);
    setIsEditing(false); // Close popup
  }

  // --- NEW: THE "NO CLOUDINARY" FIX ---
  // This converts the file to text so we can save it directly
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("File is too big! Please use an image under 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    
    reader.onloadend = async () => {
      const base64String = reader.result;
      // Send the text string to your existing update function
      await handleProfilePicUpdate(base64String);
    };
  };

  if (!session) return <div className="p-10 text-center">Please log in.</div>;

  return (
    <div className="min-h-screen bg-white md:bg-gray-50 pb-20">
      <div className="max-w-2xl mx-auto md:py-8">
        
        {/* HEADER */}
        <div className="flex flex-col items-center mb-8 bg-white p-6 md:rounded-3xl md:shadow-lg md:border border-purple-50 relative">
            
            {/* Profile Image */}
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

            {/* --- FIX: UPDATED POPUP --- */}
            {isEditing && (
                <div className="absolute z-20 top-28 bg-white p-4 rounded-xl shadow-2xl border border-purple-100 animate-bounce-in w-64 text-center">
                    <p className="text-sm font-bold text-gray-700 mb-2">Upload New Photo</p>
                    
                    {/* The Simple HTML Input (Replaces Cloudinary Widget) */}
                    <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileChange}
                        className="block w-full text-sm text-slate-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-full file:border-0
                        file:text-xs file:font-semibold
                        file:bg-purple-50 file:text-purple-700
                        hover:file:bg-purple-100 mb-2"
                    />

                    <button onClick={() => setIsEditing(false)} className="text-xs text-red-500 mt-2 hover:underline">Cancel</button>
                </div>
            )}

            <h1 className="text-xl font-bold text-gray-900">{session.user.name || "Insta User"}</h1>
            <p className="text-gray-400 text-sm mb-4">{session.user.email}</p>

            {/* STATS ROW */}
            <div className="flex gap-12 text-center w-full justify-center border-t pt-4 mt-2">
                <div>
                    <span className="block font-bold text-lg text-gray-800">{posts.length}</span>
                    <span className="text-xs text-gray-500 tracking-wide uppercase">Posts</span>
                </div>
                <div>
                    <span className="block font-bold text-lg text-gray-800">{stats.followers}</span>
                    <span className="text-xs text-gray-500 tracking-wide uppercase">Followers</span>
                </div>
                <div>
                    <span className="block font-bold text-lg text-gray-800">{stats.following}</span>
                    <span className="text-xs text-gray-500 tracking-wide uppercase">Following</span>
                </div>
            </div>
        </div>

        {/* POSTS GRID */}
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