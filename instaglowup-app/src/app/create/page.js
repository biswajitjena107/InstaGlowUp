'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import ImageUpload from '@/components/ImageUpload';

export default function CreatePost() {
  const { data: session } = useSession();
  const router = useRouter();

  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  // 1. THE AI ENHANCE FUNCTION
  const handleEnhance = () => {
    if (!imageUrl) return;
    
    // Check if already enhanced to prevent double-click issues
    if (imageUrl.includes('/e_improve')) return;

    // We inject the 'e_improve' parameter into the Cloudinary URL
    // From: .../upload/v1234/image.jpg
    // To:   .../upload/e_improve/v1234/image.jpg
    const enhancedUrl = imageUrl.replace('/upload/', '/upload/e_improve/');
    setImageUrl(enhancedUrl);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!session || !imageUrl) return;

    setLoading(true);
    try {
      await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caption,
          imageUrl, // This sends the ENHANCED url if they clicked the button
          user: session.user.id,
        }),
      });
      router.push('/profile');
      router.refresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-5 bg-white shadow-md rounded-lg">
      <h1 className="text-2xl font-bold mb-5 text-center">Create New Post</h1>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Image Preview Area */}
        <div className="border-2 border-dashed border-gray-300 p-4 rounded-md text-center">
            {imageUrl ? (
                <div className="space-y-3">
                    <div className="relative w-full h-64">
                        <img src={imageUrl} alt="Preview" className="w-full h-full object-contain rounded" />
                    </div>
                    
                    {/* 2. AI BUTTON */}
                    <div className="flex gap-2 justify-center">
                        <button 
                            type="button"
                            onClick={handleEnhance}
                            className="bg-purple-600 text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-purple-700 transition flex items-center gap-2"
                        >
                            ✨ AI Enhance
                        </button>
                        <button 
                            type="button"
                            onClick={() => setImageUrl('')}
                            className="text-red-500 text-sm underline"
                        >
                            Remove
                        </button>
                    </div>
                </div>
            ) : (
                <ImageUpload onUpload={(url) => setImageUrl(url)} />
            )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Caption</label>
          <textarea
            className="w-full p-2 border rounded-md"
            rows="3"
            placeholder="Write a caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
        >
          {loading ? 'Posting...' : 'Share Post'}
        </button>
      </form>
    </div>
  );
}