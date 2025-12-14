'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function CreatePost() {
  const { data: session } = useSession();
  const router = useRouter();

  // State
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  
  // Note: We don't ask the user for category anymore. 
  // We will detect it silently before saving.
  const [isGhibli, setIsGhibli] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 1. REUSABLE UPLOAD FUNCTION
  const performUpload = async (fileToUse, ghibliValue) => {
    if (!fileToUse) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', fileToUse);
    formData.append('ghibli', ghibliValue); 

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setImageUrl(data.url);
      } else {
        alert("Upload failed");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  // 2. HANDLERS
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    performUpload(file, isGhibli); 
  };

  const handleGhibliToggle = (e) => {
    const newValue = e.target.checked;
    setIsGhibli(newValue);
    if (selectedFile) {
        performUpload(selectedFile, newValue);
    }
  };

  // 3. SILENT AI CATEGORIZATION & SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!session || !imageUrl) return;
    
    setSubmitting(true);
    let detectedCategory = 'personal'; // Default

    // Run AI silently to pick a category based on caption
    try {
        const aiRes = await fetch('/api/ai/classify', {
            method: 'POST',
            body: JSON.stringify({ text: caption })
        });
        const aiData = await aiRes.json();
        if (aiData.category) detectedCategory = aiData.category;
    } catch (error) {
        console.log("AI Category failed, using default");
    }

    // Save Post
    try {
      await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            caption, 
            imageUrl, 
            category: detectedCategory, // Saved automatically!
            user: session.user.id 
        }),
      });
      router.push('/profile');
      router.refresh();
    } catch (err) { 
        console.error(err);
        setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow-xl rounded-2xl">
      <h1 className="text-2xl font-bold mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
        Create New Post ✨
      </h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Caption Input */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Caption</label>
          <textarea
            className="w-full p-3 border rounded-xl bg-gray-50 focus:bg-white transition outline-none"
            rows="3"
            placeholder="Write something..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            required
          />
        </div>

        {/* Ghibli Filter Checkbox */}
        <div className={`p-3 rounded-xl border transition ${isGhibli ? 'bg-indigo-50 border-indigo-200' : 'bg-gray-50 border-gray-100'}`}>
            <label className="flex items-center gap-3 cursor-pointer">
                <input 
                    type="checkbox" 
                    className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                    checked={isGhibli}
                    onChange={handleGhibliToggle} 
                />
                <span className="font-semibold text-indigo-900">🎨 Apply Studio Ghibli Filter (AI)</span>
            </label>
        </div>

        {/* Image Upload Area */}
        <div className="border-2 border-dashed border-gray-300 p-4 rounded-xl text-center hover:bg-gray-50 transition relative min-h-[200px] flex items-center justify-center">
            {uploading ? (
                <div className="py-10">
                     <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                     <p className="text-sm font-bold text-purple-600 animate-pulse">
                        {isGhibli ? "Creating Anime Art..." : "Enhancing..."}
                     </p>
                </div>
            ) : imageUrl ? (
                <div className="relative group w-full">
                    <img src={imageUrl} alt="Preview" className="w-full h-64 object-contain rounded-lg shadow-sm" />
                    <button 
                        type="button"
                        onClick={() => { setImageUrl(''); setSelectedFile(null); }}
                        className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full shadow hover:bg-red-600 transition"
                    >
                        ✕
                    </button>
                    {isGhibli && (
                        <span className="absolute bottom-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded font-bold shadow">
                            ✨ Ghibli Mode Active
                        </span>
                    )}
                </div>
            ) : (
                <label className="cursor-pointer block py-8 w-full">
                    <span className="text-4xl block mb-2">📷</span>
                    <span className="font-semibold text-gray-500">Click to Upload Photo</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
                </label>
            )}
        </div>

        <button
          type="submit"
          disabled={!imageUrl || uploading || submitting}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-bold hover:shadow-lg hover:scale-[1.01] transition disabled:opacity-50"
        >
          {submitting ? 'Sharing...' : 'Share Post 🚀'}
        </button>
      </form>
    </div>
  );
}