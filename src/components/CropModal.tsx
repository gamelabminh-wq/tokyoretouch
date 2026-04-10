import React, { useState, useCallback, useRef } from 'react';
import ReactCrop, { type Crop, centerCrop, makeAspectCrop, PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import getCroppedImg from '../lib/cropImage';

interface CropModalProps {
  image: string;
  onCropComplete: (croppedImage: string) => void;
  onClose: () => void;
  aspectRatio?: number;
  lang: 'vi' | 'jp';
}

const ASPECT_RATIOS = [
  { vi: 'Tự do', jp: '自由', value: undefined },
  { vi: 'Vuông 1:1', jp: 'スクエア 1:1', value: 1 },
  { vi: 'Chân dung 3:4', jp: 'ポートレート 3:4', value: 3 / 4 },
  { vi: 'Ngang 4:3', jp: 'ランドスケープ 4:3', value: 4 / 3 },
  { vi: 'Dọc 9:16', jp: '縦向き 9:16', value: 9 / 16 },
  { vi: 'Rộng 16:9', jp: 'ワイド 16:9', value: 16 / 9 },
];

export function CropModal({ image, onCropComplete, onClose, aspectRatio: initialAspect, lang }: CropModalProps) {
  const [crop, setCrop] = useState<Crop>();
  const [aspect, setAspect] = useState<number | undefined>(initialAspect);
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [zoom, setZoom] = useState(1);
  const imgRef = useRef<HTMLImageElement>(null);

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    const initialCrop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 100,
          height: 100,
        },
        aspect,
        width,
        height
      ),
      width,
      height
    );
    setCrop(initialCrop);
  }

  const handleConfirm = async () => {
    if (imgRef.current && completedCrop) {
      const image = imgRef.current;
      const scaleX = image.naturalWidth / image.width;
      const scaleY = image.naturalHeight / image.height;

      const scaledCrop = {
        x: completedCrop.x * scaleX,
        y: completedCrop.y * scaleY,
        width: completedCrop.width * scaleX,
        height: completedCrop.height * scaleY,
      };

      try {
        const croppedImage = await getCroppedImg(image.src, scaledCrop);
        onCropComplete(croppedImage);
        onClose();
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
    >
      <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden flex flex-col h-[85vh] max-h-[800px]">
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between shrink-0">
          <h3 className="text-white font-bold text-sm uppercase tracking-widest">
            {lang === 'vi' ? 'Cắt ảnh tham chiếu' : '参照画像を切り抜く'}
          </h3>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Cropper Container */}
        <div className="relative flex-1 bg-black overflow-auto custom-cropper p-8 min-h-0 flex items-start justify-center">
          <div className="inline-block">
            <ReactCrop
              crop={crop}
              onChange={(c) => setCrop(c)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={aspect}
            >
              <img 
                ref={imgRef}
                src={image} 
                onLoad={onImageLoad}
                style={{ 
                  maxHeight: `${500 * zoom}px`,
                  width: 'auto',
                  display: 'block',
                }}
                alt="Crop target"
              />
            </ReactCrop>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#0a0a0a] border-t border-white/10 space-y-4 shrink-0">
          {/* Zoom Control */}
          <div className="flex items-center gap-4 px-2">
            <span className="text-[10px] text-white/40 uppercase tracking-widest shrink-0">
              {lang === 'vi' ? 'Thu nhỏ / Phóng to' : '縮小 / 拡大'}
            </span>
            <input 
              type="range" 
              min="0.2" 
              max="1.5" 
              step="0.01" 
              value={zoom} 
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="flex-1 accent-blue-600"
            />
            <span className="text-[10px] text-white font-mono w-10 text-right">{Math.round(zoom * 100)}%</span>
          </div>

          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="flex-1 bg-white/5 hover:bg-white/10 text-white py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all"
            >
              {lang === 'vi' ? 'Hủy' : 'キャンセル'}
            </button>
            <button 
              onClick={handleConfirm}
              className="flex-[2] bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(37,99,235,0.3)]"
            >
              <Check size={16} />
              {lang === 'vi' ? 'Xác nhận' : '確定'}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
