'use client';

import { CldUploadWidget } from 'next-cloudinary';

export default function ImageUpload({ onUpload }) {
  return (
    <CldUploadWidget
      uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET}
      onSuccess={(result) => {
        // Safe check: ensure the secure_url actually exists
        if (result.info && result.info.secure_url) {
            console.log("Upload Success:", result.info.secure_url);
            onUpload(result.info.secure_url); // Send JUST the URL string to parent
        }
      }}
    >
      {({ open }) => {
        return (
          <button 
            type="button" // Important: Prevents the form from auto-submitting
            onClick={() => open()}
            className="bg-gray-200 border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 transition"
          >
            Upload Photo
          </button>
        );
      }}
    </CldUploadWidget>
  );
}