import React from 'react';

interface ImageSourceDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onLocalUpload: () => void;
  onGooglePhotos: () => void;
}

export default function ImageSourceDialog({
  isOpen,
  onClose,
  onLocalUpload,
  onGooglePhotos,
}: ImageSourceDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 max-w-md w-full mx-auto animate-scale-in border border-gray-100" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">Choose Image Source</h3>
        <p className="text-gray-600 text-sm md:text-base mb-6">Where would you like to upload the image from?</p>

        <div className="space-y-3">
          <button
            onClick={onLocalUpload}
            className="w-full flex items-center gap-4 p-4 md:p-5 border-2 border-gray-200 rounded-xl hover:border-[#c9a961] hover:bg-[#f5ebe0]/50 transition-all duration-300 group"
          >
            <div className="text-3xl md:text-4xl group-hover:scale-110 transition-transform">💻</div>
            <div className="text-left flex-1">
              <p className="font-semibold text-gray-900">Local Computer</p>
              <p className="text-sm text-gray-600">Upload from your device</p>
            </div>
          </button>

          <button
            onClick={onGooglePhotos}
            className="w-full flex items-center gap-4 p-4 md:p-5 border-2 border-gray-200 rounded-xl hover:border-[#c9a961] hover:bg-[#f5ebe0]/50 transition-all duration-300 group"
          >
            <div className="text-3xl md:text-4xl group-hover:scale-110 transition-transform">📷</div>
            <div className="text-left flex-1">
              <p className="font-semibold text-gray-900">Google Photos</p>
              <p className="text-sm text-gray-600">Select from Google Photos</p>
            </div>
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-6 px-4 py-3 text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
