"use client";
import { CldImage } from 'next-cloudinary';
import { useState } from 'react';

export default function EnhancedImage({ publicId, altText }) {
  const [isEnhanced, setIsEnhanced] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      {/* The Image Viewer */}
      <div className="relative w-full aspect-square bg-gray-100 rounded-lg overflow-hidden border">
        <CldImage
          src={publicId}
          width="600"
          height="600"
          crop="fill"
          // 1. IMPROVE: Fixes lighting, contrast and color automatically
          improve={isEnhanced} 
          // 2. RESTORE: Uses AI to remove noise and sharpen blurry faces
          restore={isEnhanced} 
          alt={altText}
          sizes="100vw"
        />
        
        {/* Label to show user what is happening */}
        {isEnhanced && (
          <span className="absolute top-2 right-2 bg-purple-600 text-white text-xs px-2 py-1 rounded-full animate-pulse">
            ✨ AI Enhanced
          </span>
        )}
      </div>

      {/* The Magic Button */}
      <button
        onClick={() => setIsEnhanced(!isEnhanced)}
        className={`py-2 px-4 rounded-md font-semibold transition-all ${
          isEnhanced 
            ? "bg-gray-200 text-gray-800" 
            : "bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg"
        }`}
      >
        {isEnhanced ? "Show Original" : "✨ Magic Fix (AI)"}
      </button>
    </div>
  );
}