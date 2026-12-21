import React, { useRef, useState, useEffect } from 'react';
import { TranslationDictionary } from '../data/translations';
import { Download, RotateCcw, Palette, Brush, Eraser, Check, Sparkles } from 'lucide-react';

interface ColoringTemplate {
  id: string;
  name: string;
  motif: string;
  svgPath: string;
}

const TEMPLATES: ColoringTemplate[] = [
  {
    id: 'flower-of-life',
    name: 'Sacred Creation Circles (Flower of Life)',
    motif: 'Sacred Geometry & Divine Order',
    svgPath: 'M 150 150 m -60, 0 a 60,60 0 1,0 120,0 a 60,60 0 1,0 -120,0 M 150 90 a 60,60 0 1,0 0,120 a 60,60 0 1,0 0,-120 M 202 120 a 60,60 0 1,0 0,60 a 60,60 0 1,0 0,-60 M 98 120 a 60,60 0 1,0 0,60 a 60,60 0 1,0 0,-60'
  },
  {
    id: 'dove-branch',
    name: 'Dove of Peace & Olive Branch',
    motif: 'Renewal of Life & Covenant',
    svgPath: 'M 90,170 C 110,130 140,110 180,105 C 220,100 240,120 230,150 C 210,170 170,190 120,185 Z M 180,105 C 190,75 220,60 250,70 C 230,95 210,105 180,105 Z M 105,175 C 90,190 70,195 50,190 C 70,175 90,175 105,175 Z'
  },
  {
    id: 'sunbeam-cross',
    name: 'Golden Sunbeams & Central Cross',
    motif: 'Light of the World & Life Restored',
    svgPath: 'M 140,50 L 160,50 L 160,110 L 220,110 L 220,130 L 160,130 L 160,250 L 140,250 L 140,130 L 80,130 L 80,110 L 140,110 Z M 150,150 m -120,0 a 120,120 0 1,0 240,0 a 120,120 0 1,0 -240,0'
  },
  {
    id: 'rainbow-ark',
    name: 'The Rainbow Arch & Resting Ark',
    motif: 'Enduring Promise to All Earth',
    svgPath: 'M 50,220 C 50,120 250,120 250,220 M 70,220 C 70,140 230,140 230,220 M 90,220 C 90,160 210,160 210,220 M 110,210 L 190,210 L 175,235 L 125,235 Z'
  }
];

const SACRED_PALETTE = [
  '#8A0303', // Blood red
  '#D97706', // Warm amber / sunbeam
  '#F59E0B', // Gold
  '#10B981', // Emerald green / olive
  '#0284C7', // Sky cyan / waters
  '#4F46E5', // Deep lapis blue
  '#9333EA', // Royal violet
  '#78350F', // Earth brown
  '#111111', // Deep charcoal
  '#FFFFFF'  // Pure light / eraser
];

interface KidsColoringStudioProps {
  t: TranslationDictionary;
}

export const KidsColoringStudio: React.FC<KidsColoringStudioProps> = ({ t }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<ColoringTemplate>(TEMPLATES[0]);
  const [currentColor, setCurrentColor] = useState<string>('#8A0303');
  const [brushSize, setBrushSize] = useState<number>(10);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [isEraser, setIsEraser] = useState<boolean>(false);

  // Initialize canvas with chosen template
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas to white
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw base template lines cleanly in dark charcoal
    drawTemplateOutline(ctx, selectedTemplate);
  }, [selectedTemplate]);

  const drawTemplateOutline = (ctx: CanvasRenderingContext2D, template: ColoringTemplate) => {
    ctx.save();
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Draw template using Path2D
    try {
      const p = new Path2D(template.svgPath);
      ctx.stroke(p);
    } catch {
      // Fallback geometric circles
      ctx.beginPath();
      ctx.arc(150, 150, 80, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const pos = getPos(e, canvas);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getPos(e, canvas);
    ctx.strokeStyle = isEraser ? '#FFFFFF' : currentColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const getPos = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement
  ) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e && e.touches[0]) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawTemplateOutline(ctx, selectedTemplate);
  };

  const downloadArtwork = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `sacred_art_${selectedTemplate.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-7 border border-emerald-200 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="font-title text-lg sm:text-xl font-bold text-emerald-950 flex items-center gap-2">
            <Palette className="w-5 h-5 text-emerald-600" />
            <span>{t.kidsModeColoring}</span>
          </h3>
          <p className="font-ui text-xs text-stone-600">
            Sacred geometry and creation motifs. Color on screen or print out for crayons and paints.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={clearCanvas}
            className="p-2 rounded-xl text-stone-600 hover:bg-stone-100 border border-stone-200 transition-colors cursor-pointer"
            title="Reset Canvas"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={downloadArtwork}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            title="Download Colored Picture"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Save Artwork</span>
          </button>
        </div>
      </div>

      {/* Template Chooser */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {TEMPLATES.map((tmpl) => (
          <button
            key={tmpl.id}
            onClick={() => setSelectedTemplate(tmpl)}
            className={`p-2.5 rounded-2xl border text-left text-xs transition-all cursor-pointer ${
              selectedTemplate.id === tmpl.id
                ? 'bg-emerald-50 border-emerald-500 shadow-xs ring-1 ring-emerald-500'
                : 'border-stone-200 hover:bg-stone-50'
            }`}
          >
            <span className="font-bold block text-stone-900 truncate">{tmpl.name}</span>
            <span className="text-[10px] text-stone-500 block truncate">{tmpl.motif}</span>
          </button>
        ))}
      </div>

      {/* Main Studio: Canvas & Tools */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Interactive Canvas */}
        <div className="md:col-span-8 flex justify-center">
          <div className="relative p-2 bg-stone-100 rounded-2xl border border-stone-300 shadow-inner">
            <canvas
              ref={canvasRef}
              width={300}
              height={300}
              className="bg-white rounded-xl shadow-xs cursor-crosshair touch-none w-full max-w-[300px] h-[300px]"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
          </div>
        </div>

        {/* Brush & Color Controls */}
        <div className="md:col-span-4 space-y-4">
          <div>
            <span className="block text-xs font-semibold text-stone-700 mb-2">Color Palette</span>
            <div className="grid grid-cols-5 gap-2">
              {SACRED_PALETTE.map((color) => (
                <button
                  key={color}
                  onClick={() => {
                    setCurrentColor(color);
                    setIsEraser(false);
                  }}
                  className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer flex items-center justify-center ${
                    currentColor === color && !isEraser
                      ? 'scale-110 border-stone-900 shadow-xs'
                      : 'border-stone-200 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                  title={`Color ${color}`}
                >
                  {currentColor === color && !isEraser && (
                    <Check
                      className={`w-3.5 h-3.5 ${
                        color === '#FFFFFF' || color === '#F59E0B' ? 'text-black' : 'text-white'
                      }`}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-stone-100">
            <div className="flex items-center justify-between mb-2 text-xs">
              <span className="font-semibold text-stone-700">Brush Size: {brushSize}px</span>
              <button
                onClick={() => setIsEraser(!isEraser)}
                className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                  isEraser
                    ? 'bg-stone-800 text-white border-stone-800'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
                title="Eraser tool"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Eraser</span>
              </button>
            </div>
            <input
              type="range"
              min={3}
              max={30}
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          <div className="p-3 bg-emerald-50 rounded-xl text-[11px] text-emerald-900 leading-relaxed border border-emerald-100">
            Tip: You can color your artwork right here, or click <strong>Print Packet</strong> to get full-page coloring pages for crayons and colored pencils.
          </div>
        </div>
      </div>
    </div>
  );
};
