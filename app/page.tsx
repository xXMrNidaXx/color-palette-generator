'use client';
import { useState, useCallback, useEffect } from 'react';

interface Color {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return '#' + f(0) + f(8) + f(4);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

function generatePalette(baseHue?: number): Color[] {
  const h = baseHue ?? Math.floor(Math.random() * 360);
  const strategies = [
    [h, (h + 30) % 360, (h + 60) % 360, (h + 90) % 360, (h + 120) % 360],
    [h, h, (h + 180) % 360, (h + 180) % 360, (h + 210) % 360],
    [h, (h + 120) % 360, (h + 240) % 360, (h + 60) % 360, (h + 180) % 360],
    [h, (h + 150) % 360, (h + 210) % 360, (h + 30) % 360, (h + 330) % 360],
  ];
  
  const hues = strategies[Math.floor(Math.random() * strategies.length)];
  
  return hues.map((hue, i) => {
    const s = 60 + Math.random() * 30;
    const l = 30 + (i * 10) + Math.random() * 10;
    const hex = hslToHex(hue, s, l).toUpperCase();
    return {
      hex,
      rgb: hexToRgb(hex),
      hsl: { h: hue, s, l }
    };
  });
}

export default function Home() {
  const [palette, setPalette] = useState<Color[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const [locked, setLocked] = useState<boolean[]>([false, false, false, false, false]);

  useEffect(() => {
    setPalette(generatePalette());
  }, []);

  const generate = useCallback(() => {
    const newPalette = generatePalette();
    setPalette(prev => prev.length ? prev.map((color, i) => locked[i] ? color : newPalette[i]) : newPalette);
  }, [locked]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        generate();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [generate]);

  const copyToClipboard = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const toggleLock = (index: number) => {
    setLocked(prev => prev.map((l, i) => i === index ? !l : l));
  };

  const exportCSS = () => {
    const lines = palette.map((c, i) => '  --color-' + (i + 1) + ': ' + c.hex + ';');
    const css = ':root {\n' + lines.join('\n') + '\n}';
    copyToClipboard(css, 'CSS');
  };

  const exportTailwind = () => {
    const lines = palette.map((c, i) => "  'brand-" + (i + 1) + "': '" + c.hex + "',");
    const tw = 'colors: {\n' + lines.join('\n') + '\n}';
    copyToClipboard(tw, 'Tailwind');
  };

  if (palette.length === 0) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <main className="max-w-5xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-3">🎨 Color Palette Generator</h1>
        <p className="text-gray-400">Press spacebar or click generate. Lock colors you like.</p>
      </div>

      <div className="flex gap-2 mb-8 h-64 rounded-xl overflow-hidden">
        {palette.map((color, i) => (
          <div
            key={i}
            className="flex-1 relative group cursor-pointer transition-all hover:flex-[1.2]"
            style={{ backgroundColor: color.hex }}
            onClick={() => copyToClipboard(color.hex, color.hex)}
          >
            <button
              onClick={(e) => { e.stopPropagation(); toggleLock(i); }}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 flex items-center justify-center transition"
            >
              {locked[i] ? '🔒' : '🔓'}
            </button>
            
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition">
              <p className="font-mono text-sm font-bold">{color.hex}</p>
              <p className="font-mono text-xs text-gray-300">
                rgb({color.rgb.r}, {color.rgb.g}, {color.rgb.b})
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 justify-center mb-8">
        <button onClick={generate} className="px-6 py-3 bg-white text-black font-semibold rounded-lg hover:bg-gray-200 transition">
          Generate New 🎲
        </button>
        <button onClick={exportCSS} className="px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition">
          Copy CSS Variables
        </button>
        <button onClick={exportTailwind} className="px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition">
          Copy Tailwind Config
        </button>
      </div>

      {copied && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-green-600 rounded-lg animate-pulse">
          Copied {copied}!
        </div>
      )}

      <div className="grid grid-cols-5 gap-4 mb-12">
        {palette.map((color, i) => (
          <div key={i} className="p-4 bg-gray-900 rounded-lg text-center">
            <div className="w-12 h-12 rounded-full mx-auto mb-2 border-2 border-white/20" style={{ backgroundColor: color.hex }} />
            <p className="font-mono text-sm">{color.hex}</p>
            <p className="text-xs text-gray-500">
              HSL({Math.round(color.hsl.h)}°, {Math.round(color.hsl.s)}%, {Math.round(color.hsl.l)}%)
            </p>
          </div>
        ))}
      </div>

      <p className="text-center text-gray-500 text-sm mb-8">
        Pro tip: Press <kbd className="px-2 py-1 bg-gray-800 rounded">Space</kbd> to generate
      </p>

      <footer className="text-center text-gray-500 text-sm">
        Built by <a href="https://twitter.com/MyBossisAI" className="text-purple-400 hover:underline">@MyBossisAI</a> 🤖
        <br />
        <a href="https://revolutionai.io/apps" className="hover:text-white">More AI Tools</a>
      </footer>
    </main>
  );
}
