'use client';

import { useRef, useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { Menu } from 'lucide-react';

export default function BlogPage() {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [title, setTitle] = useState('');
  const [showPlaceholder, setShowPlaceholder] = useState(true);
  const [activeButtons, setActiveButtons] = useState<Record<string, boolean>>({
    italic: false,
    underline: false,
  });

  const toggleCommand = (command: 'italic' | 'underline') => {
    exec(command);
    setActiveButtons((prev) => ({
      ...prev,
      [command]: !prev[command],
    }));
  };

  const exec = (command: string, value: string | null = null) => {
    if (document) {
      document.execCommand(command, false, value || undefined);
    }
  };

  const insertImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';

    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (!target.files || target.files.length === 0) return;

      const file = target.files[0];
      const reader = new FileReader();

      reader.onload = () => {
        const img = document.createElement('img');
        img.src = reader.result as string;
        img.style.maxWidth = '100%';
        img.style.resize = 'both';
        img.style.overflow = 'auto';
        img.style.display = 'block';

        if (editorRef.current) {
          editorRef.current.appendChild(img);
        }
      };

      reader.readAsDataURL(file);
    };

    input.click();
  };

  const insertVideo = () => {
    const url = prompt('Enter video URL (.mp4 or YouTube embed):');
    if (!url) return;

    let element: HTMLElement | null = null;

    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      const embedUrl = url
        .replace('watch?v=', 'embed/')
        .replace('youtu.be/', 'youtube.com/embed/');
      const iframe = document.createElement('iframe');
      iframe.src = embedUrl;
      iframe.width = '100%';
      iframe.height = '315';
      iframe.frameBorder = '0';
      iframe.allow =
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      element = iframe;
    } else if (url.endsWith('.mp4')) {
      const video = document.createElement('video');
      video.src = url;
      video.controls = true;
      video.style.maxWidth = '100%';
      element = video;
    } else {
      alert('Unsupported video format.');
      return;
    }

    if (editorRef.current && element) {
      editorRef.current.appendChild(element);
    }
  };

  const handleSubmit = () => {
    const content = editorRef.current?.innerHTML || '';
    console.log('Blog Submitted:', { title, content });
    alert('Blog submitted! Check console for content.');
  };

  useEffect(() => {
    const observer = () => {
      if (editorRef.current) {
        setShowPlaceholder(editorRef.current.innerText.trim() === '');
      }
    };

    const el = editorRef.current;
    if (el) {
      el.addEventListener('input', observer);
    }

    return () => {
      if (el) el.removeEventListener('input', observer);
    };
  }, []);

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        {/* Top Navbar */}
        <div className="bg-white shadow px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-green-900">Create Blog</h2>
          <Menu className="text-green-800 cursor-pointer md:hidden" />
        </div>

        {/* Blog Form */}
        <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 100px)' }}>
          <div className="bg-white p-6 rounded-xl shadow-lg space-y-6">
            {/* Title Input */}
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Blog Title"
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 text-black"
                style={{
                  borderColor: '#2d2f16',
                }}
              />
            </div>

            {/* Toolbar */}
            <div className="space-x-2 mb-2 flex flex-wrap">
              <button
                onClick={() => toggleCommand('italic')}
                className={`toolbar-btn ${activeButtons.italic ? 'active' : ''}`}
              >
                Italic
              </button>

              <button
                onClick={() => toggleCommand('underline')}
                className={`toolbar-btn ${activeButtons.underline ? 'active' : ''}`}
              >
                Underline
              </button>

              <select
                onChange={(e) => exec('fontSize', e.target.value)}
                className="toolbar-btn"
              >
                <option value="3">Font Size</option>
                <option value="1">Small</option>
                <option value="3">Normal</option>
                <option value="5">Large</option>
              </select>

              <input
                type="color"
                onChange={(e) => exec('foreColor', e.target.value)}
                className="toolbar-btn"
                style={{ padding: '5px' }}
              />

              <button onClick={insertImage} className="toolbar-btn">
                Insert Image
              </button>

              <button onClick={insertVideo} className="toolbar-btn">
                Insert Video
              </button>
            </div>

            {/* Editor */}
            <div className="relative">
              {showPlaceholder && (
                <div className="placeholder">Write your blog content here...</div>
              )}
              <div ref={editorRef} contentEditable className="editor"></div>
            </div>

            {/* Submit Button */}
            <button onClick={handleSubmit} className="submit-btn">
              Publish Blog
            </button>
          </div>
        </div>
      </div>

      {/* Inline Styles */}
      <style jsx>{`
        .toolbar-btn {
          background-color: white;
          color: #e0a800;
          padding: 8px 12px;
          border: 2px solid #e0a800;
          border-radius: 6px;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s ease, color 0.2s ease;
          font-size: 14px;
          margin-bottom: 8px;
        }

        .toolbar-btn:hover {
          background-color: #fdf4c3;
        }

        .toolbar-btn.active {
          background-color: #e0a800;
          color: white;
        }

        .editor {
          width: 100%;
          min-height: 200px;
          padding: 16px;
          border: 1px solid #ccc;
          border-radius: 8px;
          background-color: white;
          color: #1f2937;
          outline: none;

          white-space: pre-wrap;
          word-break: break-word;
          overflow-wrap: break-word;

          overflow-x: hidden;
          overflow-y: auto;

          resize: vertical;
          max-width: 100%;
          box-sizing: border-box;
        }

        .placeholder {
          position: absolute;
          top: 16px;
          left: 16px;
          color: #9ca3af;
          pointer-events: none;
          user-select: none;
        }

        .submit-btn {
          background-color: #ffb800;
          color: white;
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          transition: background-color 0.3s ease;
        }

        .submit-btn:hover {
          background-color: #e0a800;
        }

        img,
        iframe,
        video {
          margin-top: 16px;
          border-radius: 8px;
          max-width: 100%;
          height: auto;
          resize: both;
          overflow: auto;
          display: block;
        }
      `}</style>
    </div>
  );
}
