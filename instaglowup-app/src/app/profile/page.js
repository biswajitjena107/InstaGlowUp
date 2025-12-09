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

  useEffect(() => {
    if (session?.user?.id) {
      fetchPosts(session.user.id);
      setUserImage(session.user.image || '');
    }
  }, [session]);

  async function fetchPosts(userId) {
    const res = await fetch(`/api/posts?userId=${userId}`);
    const data = await res.json();
    if (data.success) setPosts(data.data);
  }

  // 1. DELETE FUNCTION (Moved here!)
  async function handleDeletePost(postId) {
    if (!confirm("Are you sure you want to delete this post?")) return;

    try {
        const res = await fetch(`/api/posts?id=${postId}`, { method: 'DELETE' });
        const data = await res.json();
        
        if (data.success) {
            // Remove the deleted post from the screen immediately
            setPosts(prev => prev.filter(post => post._id !== postId));
        } else {
            alert("Failed to delete: " + data.error);
        }
    } catch (error) {
        console.error("Delete error:", error);
    }
  }

  async function handleProfilePicUpdate(url) {
    await fetch('/api/users/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: url })
    });
    setUserImage(url);
    setIsEditing(false);
  }

  if (!session) return <div className="p-10 text-center">Please log in.</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Profile Header */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-10 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-blue-400 to-purple-500 opacity-20"></div>

            <div className="relative z-10 group">
                <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg overflow-hidden bg-gray-200 relative">
                    {userImage ? (
                        <Image src={userImage} alt="Profile" fill className="object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl">👤</div>
                    )}
                </div>
                <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow-md hover:bg-gray-100 transition text-sm"
                >
                    📷
                </button>
            </div>

            {isEditing && (
                <div className="absolute z-20 top-20 left-10 bg-white p-4 rounded-xl shadow-2xl border animate-bounce-in">
                    <p className="text-xs font-bold mb-2 text-gray-500">Select New Photo:</p>
                    <ImageUpload onUpload={handleProfilePicUpdate} />
                </div>
            )}

            <div className="text-center md:text-left z-10">
                <h1 className="text-3xl font-bold text-gray-800">{session.user.name || "Insta User"}</h1>
                <p className="text-gray-500">{session.user.email}</p>
                <div className="flex gap-6 mt-4 justify-center md:justify-start">
                    <div className="text-center"><span className="block font-bold text-xl">{posts.length}</span><span className="text-xs text-gray-500 uppercase">Posts</span></div>
                    <div className="text-center"><span className="block font-bold text-xl">0</span><span className="text-xs text-gray-500 uppercase">Followers</span></div>
                </div>
            </div>
        </div>

        {/* Posts Grid with DELETE Option */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-6">
          {posts.map((post) => (
            <div key={post._id} className="aspect-square relative group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">
              <Image 
                src={post.imageUrl} 
                alt={post.caption} 
                fill 
                className="object-cover"
              />
              
              {/* DELETE BUTTON - Only appears on hover */}
              <button 
                  onClick={() => handleDeletePost(post._id)}
                  className="absolute top-2 right-2 bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10 hover:bg-red-700"
                  title="Delete Post"
              >
                  🗑️
              </button>

              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white font-bold transition-opacity pointer-events-none">
                 ❤️ {post.likes || 0}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}