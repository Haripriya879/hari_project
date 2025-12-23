
import React from 'react';
import { ProductDetection } from '../types';

interface DetectionOverlayProps {
  detections: ProductDetection[];
  onProductClick: (url: string) => void;
}

const DetectionOverlay: React.FC<DetectionOverlayProps> = ({ detections, onProductClick }) => {
  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {detections.map((det) => {
        const style = {
          top: `${det.box.ymin / 10}%`,
          left: `${det.box.xmin / 10}%`,
          width: `${(det.box.xmax - det.box.xmin) / 10}%`,
          height: `${(det.box.ymax - det.box.ymin) / 10}%`,
        };

        return (
          <div
            key={det.id}
            className="absolute border-2 border-yellow-400 group pointer-events-auto cursor-pointer transition-all hover:bg-yellow-400/20"
            style={style}
            onClick={() => onProductClick(det.shoppingUrl)}
          >
            <div className="absolute -top-8 left-0 bg-yellow-400 text-black text-xs font-bold px-2 py-1 rounded-t-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
              {det.label} <i className="fas fa-external-link-alt ml-1"></i>
            </div>
            
            {/* Corner Markers */}
            <div className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-white"></div>
            <div className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-white"></div>
            <div className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-white"></div>
            <div className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-white"></div>
          </div>
        );
      })}
    </div>
  );
};

export default DetectionOverlay;
