
import React, { useState, useRef, useCallback } from 'react';
import { AppState, ProductDetection } from './types';
import { detectProductsInFrame } from './services/geminiService';
import DetectionOverlay from './components/DetectionOverlay';
import ProductCard from './components/ProductCard';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.UPLOAD);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [detections, setDetections] = useState<ProductDetection[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
      setAppState(AppState.PLAYER);
    }
  };

  const captureAndDetect = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsProcessing(true);
    setDetections([]);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (context) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const base64Image = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
      const results = await detectProductsInFrame(base64Image);
      setDetections(results);
    }
    setIsProcessing(false);
  }, []);

  const handleVideoPause = () => {
    captureAndDetect();
  };

  const handleVideoPlay = () => {
    setDetections([]);
  };

  const handleProductClick = (url: string) => {
    window.open(url, '_blank');
  };

  const renderUpload = () => (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
      <div className="max-w-xl w-full text-center space-y-8">
        <div className="space-y-2">
          <div className="inline-block p-4 rounded-full bg-yellow-400/10 mb-2">
            <i className="fas fa-shopping-bag text-5xl text-yellow-400"></i>
          </div>
          <h2 className="text-4xl font-bold text-white">ShopVision AI</h2>
          <p className="text-slate-400 text-lg">Upload your video to start identifying products instantly.</p>
        </div>
        
        <label className="group relative block w-full h-80 border-2 border-dashed border-slate-700 rounded-3xl hover:border-yellow-400 transition-all cursor-pointer bg-slate-800/30 overflow-hidden">
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4">
            <div className="p-6 rounded-full bg-slate-800 group-hover:bg-yellow-400 transition-colors">
              <i className="fas fa-cloud-upload-alt text-4xl text-yellow-400 group-hover:text-black"></i>
            </div>
            <div className="text-slate-200 font-semibold text-xl">Click to upload video</div>
            <div className="text-slate-500 text-sm max-w-xs mx-auto">Discover fashion, tech, and more directly from your favorite clips.</div>
          </div>
          <input type="file" accept="video/*" onChange={handleFileUpload} className="hidden" />
        </label>
      </div>
    </div>
  );

  const renderPlayer = () => (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between z-20">
        <div className="flex items-center gap-4">
          <button onClick={() => setAppState(AppState.UPLOAD)} className="text-slate-400 hover:text-white transition-colors">
            <i className="fas fa-arrow-left"></i>
          </button>
          <div className="flex items-center gap-2">
            <i className="fas fa-shopping-bag text-yellow-400"></i>
            <span className="font-bold text-lg tracking-tight">ShopVision</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            <i className="fas fa-share-alt mr-2"></i> Share
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Video Area */}
        <div className="flex-1 relative bg-black flex items-center justify-center p-4">
          <div className="relative w-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-900/50">
            <video 
              ref={videoRef}
              src={videoUrl || ''} 
              className="w-full h-auto block"
              controls
              onPause={handleVideoPause}
              onPlay={handleVideoPlay}
            />
            
            {/* Overlay for detections */}
            <DetectionOverlay detections={detections} onProductClick={handleProductClick} />
            
            {/* Loading Indicator */}
            {isProcessing && (
              <div className="absolute inset-0 z-30 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white space-y-4">
                <div className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
                <div className="text-sm font-medium animate-pulse">Analyzing frame with AI...</div>
              </div>
            )}
            
            {/* Tip Overlay */}
            {!isProcessing && detections.length === 0 && (
               <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full text-xs font-medium text-slate-300 pointer-events-none transition-opacity">
                 <i className="fas fa-info-circle mr-2 text-yellow-400"></i> Pause the video to discover products
               </div>
            )}
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 bg-slate-900 border-l border-slate-800 flex flex-col z-10">
          <div className="p-6 border-b border-slate-800">
            <h2 className="font-bold text-lg mb-1">Detected Items</h2>
            <p className="text-xs text-slate-500">
              {detections.length > 0 
                ? `${detections.length} products found in this scene` 
                : 'Pause the video to find products'}
            </p>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {detections.length > 0 ? (
              detections.map((product) => (
                <ProductCard key={product.id} product={product} onView={handleProductClick} />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-40">
                <div className="p-6 rounded-full bg-slate-800">
                  <i className="fas fa-search text-3xl"></i>
                </div>
                <p className="text-sm">Wait for items to appear here</p>
              </div>
            )}
          </div>
          
          <div className="p-6 bg-slate-950/50 border-t border-slate-800">
            <button className="w-full py-3 px-4 bg-yellow-400 text-black font-bold rounded-xl text-sm hover:bg-yellow-300 transition-colors flex items-center justify-center gap-2">
              <i className="fas fa-cart-plus"></i> Add All to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  switch (appState) {
    case AppState.UPLOAD: return renderUpload();
    case AppState.PLAYER: return renderPlayer();
    default: return renderUpload();
  }
};

export default App;
