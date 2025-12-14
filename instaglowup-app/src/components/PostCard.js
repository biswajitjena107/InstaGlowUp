'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';

export default function PostCard({ post }) {
  const { data: session } = useSession();
  
  // Data extraction
  const postUser = post.user || {};
  const userName = postUser.name || "Unknown User";
  const userImage = postUser.image || "";

  // Interaction State
  const [likes, setLikes] = useState(post.likes || 0);
  const [comments, setComments] = useState(post.comments || []);
  const [commentText, setCommentText] = useState('');
  const [isLikeAnimating, setIsLikeAnimating] = useState(false);
  
  // --- NEW FOLLOW LOGIC START ---
  const [isFollowing, setIsFollowing] = useState(false);
  const [loadingFollow, setLoadingFollow] = useState(false);

  // Check if we are already following this user when the post loads
  useEffect(() => {
    // We check if the current logged-in user's ID is inside the post author's "followers" list
    if (session?.user?.id && postUser.followers && postUser.followers.includes(session.user.id)) {
      setIsFollowing(true);
    }
  }, [session, postUser.followers]);

  const handleFollow = async () => {
    if (!session) return alert("Please login to follow!");
    
    // 1. Optimistic UI Update (Update screen instantly before API finishes)
    const newStatus = !isFollowing;
    setIsFollowing(newStatus);
    setLoadingFollow(true);

    try {
        // 2. Call the API
        await fetch('/api/users/follow', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                targetUserId: postUser._id, 
                action: newStatus ? 'follow' : 'unfollow' 
            })
        });
    } catch (error) {
        console.error("Follow failed", error);
        setIsFollowing(!newStatus); // Revert button if it failed
    } finally {
        setLoadingFollow(false);
    }
  };
  // --- NEW FOLLOW LOGIC END ---

  const isOwner = session?.user?.id === postUser._id;

  // Handle Like
  async function handleLike() {
    setLikes(prev => prev + 1);
    setIsLikeAnimating(true);
    setTimeout(() => setIsLikeAnimating(false), 300);

    try {
        await fetch('/api/posts/interact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ postId: post._id, action: 'like' })
        });
    } catch (e) {
        console.error("Like failed", e);
    }
  }

  // Handle Comment
  async function handleComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;

    const textToSend = commentText;
    setCommentText('');

    try {
      const res = await fetch('/api/posts/interact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            postId: post._id, 
            action: 'comment', 
            text: textToSend,
            userId: session?.user?.id 
        })
      });
      
      const data = await res.json();
      if (data.success) {
        setComments(data.data.comments);
      }
    } catch (error) {
      console.error('Comment failed');
    }
  }

  return (
    <div className="bg-white border rounded-2xl mb-6 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300">
      
      {/* 1. Header with Real User Info & Follow Button */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-100 relative bg-gray-100">
                 {userImage ? (
                     <Image 
                        src={userImage} 
                        alt={userName} 
                        fill 
                        className="object-cover"
                        unoptimized={true} 
                     />
                 ) : (
                     <div className="w-full h-full flex items-center justify-center text-lg">👤</div>
                 )}
            </div>
            <div className="flex flex-col">
                <span className="font-bold text-sm text-gray-900">{userName}</span>
                <span className="text-xs text-gray-500">Original Audio</span>
            </div>
        </div>

        {/* Follow Button (Only visible if NOT owner) */}
        {!isOwner && (
            <button 
                onClick={handleFollow}
                disabled={loadingFollow}
                className={`text-xs font-bold px-4 py-2 rounded-full transition-all ${
                    isFollowing 
                    ? 'bg-gray-100 text-gray-800 border border-gray-300' 
                    : 'bg-blue-500 text-white hover:bg-blue-600 shadow-sm hover:shadow'
                }`}
            >
                {isFollowing ? 'Following' : 'Follow'}
            </button>
        )}
      </div>

      {/* 2. Image */}
      <div className="relative aspect-square w-full bg-black/5" onDoubleClick={handleLike}>
        <Image 
            src={post.imageUrl} 
            alt="Post" 
            fill 
            className="object-cover" 
            unoptimized={true}   
        />
        
        {/* Like Animation Heart */}
        <div className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-300 ${isLikeAnimating ? 'opacity-100' : 'opacity-0'}`}>
            <span className="text-white text-9xl drop-shadow-2xl animate-bounce">❤️</span>
        </div>
      </div>

      {/* 3. Actions */}
      <div className="p-4">
        <div className="flex gap-4 mb-3 text-2xl text-gray-700">
            <button onClick={handleLike} className="hover:text-red-500 hover:scale-110 transition-transform active:scale-90">
                ❤️
            </button>
            <button className="hover:text-blue-500 hover:scale-110 transition-transform active:scale-90">
                💬
            </button>
            <button className="ml-auto hover:text-green-500 hover:scale-110 transition-transform">
                ✈️
            </button>
        </div>
        
        <p className="font-bold text-sm mb-2">{likes} likes</p>
        
        <div className="mb-2">
            <span className="font-bold text-sm mr-2">{userName}</span>
            <span className="text-sm text-gray-800">{post.caption}</span>
        </div>

        {/* Comments Preview */}
        {comments.length > 0 && (
            <div className="space-y-1 mb-3">
                {comments.slice(0, 2).map((c, i) => (
                    <div key={i} className="text-sm text-gray-700">
                        <span className="font-bold text-xs mr-2">User</span>
                        {c.text}
                    </div>
                ))}
                {comments.length > 2 && <p className="text-xs text-gray-400 cursor-pointer">View all comments</p>}
            </div>
        )}
        
        {/* Add Comment Input */}
        {session && (
            <form onSubmit={handleComment} className="flex gap-2 mt-2 pt-2 border-t">
                <input 
                    type="text" 
                    placeholder="Add a comment..." 
                    className="flex-1 text-sm outline-none bg-transparent"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                />
                <button type="submit" className="text-blue-500 font-semibold text-sm disabled:opacity-50" disabled={!commentText}>
                    Post
                </button>
            </form>
        )}
      </div>
    </div>
  );
}