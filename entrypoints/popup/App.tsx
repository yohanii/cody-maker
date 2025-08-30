import React, { useState, useEffect } from 'react';
import './App.css';

interface SavedImage {
  src: string;
  alt: string;
  category: string;
  timestamp: number;
  url: string;
}

function App() {
  const [savedImages, setSavedImages] = useState<SavedImage[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    // 저장된 이미지들 불러오기
    const loadSavedImages = () => {
      chrome.storage.local.get(['cody-saved-images'], (result) => {
        const images = result['cody-saved-images'] || [];
        setSavedImages(images);
      });
    };

    loadSavedImages();

    // 스토리지 변경 감지
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes['cody-saved-images']) {
        setSavedImages(changes['cody-saved-images'].newValue || []);
      }
    };

    chrome.storage.onChanged.addListener(handleStorageChange);

    return () => {
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, []);

  const filteredImages = selectedCategory === 'all' 
    ? savedImages 
    : savedImages.filter(img => img.category === selectedCategory);

  const categories = [
    { name: 'all', label: '전체', color: '#6c5ce7' },
    { name: '상의', label: '상의', color: '#ff6b6b' },
    { name: '하의', label: '하의', color: '#4ecdc4' },
    { name: '아우터', label: '아우터', color: '#45b7d1' },
    { name: '신발', label: '신발', color: '#96ceb4' }
  ];

  const deleteImage = (timestamp: number) => {
    const updatedImages = savedImages.filter(img => img.timestamp !== timestamp);
    chrome.storage.local.set({ 'cody-saved-images': updatedImages });
  };

  const openCodyApp = () => {
    window.open('https://your-cody-app.com', '_blank');
  };

  const clearAllImages = () => {
    if (confirm('모든 저장된 이미지를 삭제하시겠습니까?')) {
      chrome.storage.local.set({ 'cody-saved-images': [] });
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>👗 Cody Maker</h1>
        <p>저장된 이미지: {savedImages.length}개</p>
      </header>

      <div className="category-filters">
        {categories.map(category => (
          <button
            key={category.name}
            className={`category-btn ${selectedCategory === category.name ? 'active' : ''}`}
            style={{ '--category-color': category.color } as React.CSSProperties}
            onClick={() => setSelectedCategory(category.name)}
          >
            {category.label}
          </button>
        ))}
      </div>

      <div className="actions">
        <button className="cody-app-btn" onClick={openCodyApp}>
          🎨 코디 앱 열기
        </button>
        <button className="clear-btn" onClick={clearAllImages}>
          🗑️ 전체 삭제
        </button>
      </div>

      <div className="images-container">
        {filteredImages.length === 0 ? (
          <div className="empty-state">
            <p>저장된 이미지가 없습니다.</p>
            <p>웹페이지에서 이미지에 마우스를 올려보세요!</p>
          </div>
        ) : (
          filteredImages.map((image, index) => (
            <div key={image.timestamp} className="image-card">
              <div className="image-header">
                <span className="category-badge" style={{ 
                  backgroundColor: categories.find(c => c.name === image.category)?.color + '20',
                  color: categories.find(c => c.name === image.category)?.color
                }}>
                  {image.category}
                </span>
                <button 
                  className="delete-btn"
                  onClick={() => deleteImage(image.timestamp)}
                >
                  ×
                </button>
              </div>
              <img 
                src={image.src} 
                alt={image.alt} 
                className="saved-image"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik0zMCAzMEg3MFY3MEgzMFYzMFoiIGZpbGw9IiNEN0Q3RDciLz4KPHN2ZyB4PSIzNSIgeT0iMzUiIHdpZHRoPSIzMCIgaGVpZ2h0PSIzMCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cGF0aCBkPSJNMTkgMTlIMVY1aDE0djE0eiIgZmlsbD0iI0E5QjlCOSIvPgo8cGF0aCBkPSJNMTkgMTlIMVY1aDE0djE0eiIgZmlsbD0iI0E5QjlCOSIvPgo8L3N2Zz4KPC9zdmc+';
                }}
              />
              <div className="image-info">
                <p className="image-alt">{image.alt || '이미지'}</p>
                <p className="image-url">{new URL(image.url).hostname}</p>
                <p className="image-time">
                  {new Date(image.timestamp).toLocaleDateString('ko-KR')}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
