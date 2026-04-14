import { Image } from 'lucide-react';

export default function GalleryPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pb-20">
      <div className="max-w-screen-xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl">
            <Image size={32} className="text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Gallery</h1>
            <p className="text-gray-600">Your shared memories and moments</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Image size={64} className="text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">No Memories Yet</h2>
          <p className="text-gray-600">
            Start creating memories by completing challenges or watching movies together!
          </p>
        </div>
      </div>
    </div>
  );
}
