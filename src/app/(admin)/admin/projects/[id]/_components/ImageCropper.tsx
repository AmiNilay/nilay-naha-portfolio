"use client";

import { useCallback, useState } from "react";
import Cropper from "react-easy-crop";
import { motion, AnimatePresence } from "framer-motion";
import { Crop } from "lucide-react";

const getCroppedImg = async (imageSrc: string, pixelCrop: any): Promise<File> => {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    // Without this, a saved image from another host taints the canvas.
    if (/^https?:/i.test(imageSrc)) img.crossOrigin = "anonymous";
    img.src = imageSrc;
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
  });
  const canvas = document.createElement("canvas");
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No 2d context");
  ctx.drawImage(image, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, 0, 0, pixelCrop.width, pixelCrop.height);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) { reject(new Error("Canvas is empty")); return; }
      resolve(new File([blob], "cropped-image.jpg", { type: "image/jpeg" }));
    }, "image/jpeg", 0.95);
  });
};

/** The crop / reframe window for the cover image. Hands back the cropped JPEG. */
export default function ImageCropper({ src, onCancel, onUseOriginal, onDone, onError }: {
  src: string | null;
  onCancel: () => void;
  onUseOriginal: () => void;
  onDone: (image: File) => void;
  onError: () => void;
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [cropAspect, setCropAspect] = useState<number | undefined>(16 / 9);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const onCropComplete = useCallback((_croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const apply = async () => {
    if (!src || !croppedAreaPixels) return;
    try {
      onDone(await getCroppedImg(src, croppedAreaPixels));
    } catch (e) {
      console.error(e);
      onError();
    }
  };

  return (
    <AnimatePresence>
      {src && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-4"
        >
          {/* Cropper Canvas Container */}
          <div className="relative w-full max-w-4xl h-[55vh] bg-zinc-950 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl">
            <Cropper 
              image={src} 
              crop={crop} 
              zoom={zoom} 
              aspect={cropAspect} 
              onCropChange={setCrop} 
              onZoomChange={setZoom} 
              onCropComplete={onCropComplete} 
            />
          </div>

          {/* Controls Bar */}
          <div className="w-full max-w-4xl mt-4 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-xl">
            {/* Aspect Ratio Switches */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-semibold uppercase text-zinc-400 mr-1">Ratio:</span>
              {[
                { label: "16:9", val: 16 / 9 },
                { label: "4:3", val: 4 / 3 },
                { label: "1:1", val: 1 / 1 },
                { label: "Free", val: undefined },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setCropAspect(item.val)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    cropAspect === item.val
                      ? "bg-blue-600 text-white"
                      : "bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Zoom Slider */}
            <div className="w-full sm:w-48 flex items-center gap-2 text-zinc-200">
              <span className="text-[11px] font-semibold uppercase text-zinc-400">Zoom</span>
              <input 
                type="range" 
                value={zoom} 
                min={1} 
                max={3} 
                step={0.1} 
                onChange={(e) => setZoom(Number(e.target.value))} 
                className="w-full accent-blue-500 cursor-pointer" 
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button 
                type="button" 
                onClick={() => onCancel()} 
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={onUseOriginal} 
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-100 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-600 transition-colors"
                title="Use original image with its exact aspect ratio without cropping"
              >
                Use Original (No Crop)
              </button>
              <button 
                type="button" 
                onClick={apply} 
                className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 flex items-center justify-center gap-1.5 shadow-lg shadow-blue-600/20 active:scale-[0.98] transition-all"
              >
                <Crop size={14} /> Apply Crop
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
