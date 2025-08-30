// Chrome API 타입 선언
declare global {
  interface Window {
    chrome: {
      storage: {
        local: {
          get: (keys: string[], callback: (result: any) => void) => void;
          set: (items: any, callback?: () => void) => void;
        };
      };
    };
  }
}

export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    console.log('Cody Maker Extension loaded');
    
    // Quick Select Palette 컴포넌트 생성
    const createQuickSelectPalette = () => {
      const palette = document.createElement('div');
      palette.id = 'cody-quick-select-palette';
      palette.style.cssText = `
        position: fixed;
        z-index: 10000;
        background: white;
        border: 1px solid #ddd;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        padding: 8px;
        display: none;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 14px;
      `;
      
      const categories = [
        { name: '상의', color: '#ff6b6b', icon: '👕' },
        { name: '하의', color: '#4ecdc4', icon: '👖' },
        { name: '아우터', color: '#45b7d1', icon: '🧥' },
        { name: '신발', color: '#96ceb4', icon: '👟' }
      ];
      
      categories.forEach(category => {
        const button = document.createElement('button');
        button.innerHTML = `${category.icon} ${category.name}`;
        button.style.cssText = `
          display: block;
          width: 100%;
          padding: 8px 12px;
          margin: 2px 0;
          border: none;
          border-radius: 6px;
          background: ${category.color}20;
          color: ${category.color};
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
          text-align: left;
        `;
        
        button.addEventListener('mouseenter', () => {
          button.style.background = `${category.color}40`;
        });
        
        button.addEventListener('mouseleave', () => {
          button.style.background = `${category.color}20`;
        });
        
        button.addEventListener('click', () => {
          if (currentHoveredImage) {
            saveImageToCodyApp(currentHoveredImage, category.name);
          }
          hidePalette();
        });
        
        palette.appendChild(button);
      });
      
      return palette;
    };
    
    // 이미지 저장 함수
    const saveImageToCodyApp = (image: HTMLImageElement, category: string) => {
      const imageData = {
        src: image.src,
        alt: image.alt || '이미지',
        category: category,
        timestamp: Date.now(),
        url: window.location.href
      };
      
      // chrome.storage.local에 저장
      if (typeof window.chrome !== 'undefined' && window.chrome.storage) {
        window.chrome.storage.local.get(['cody-saved-images'], (result: any) => {
          const savedImages = result['cody-saved-images'] || [];
          savedImages.push(imageData);
          window.chrome.storage.local.set({ 'cody-saved-images': savedImages });
        });
      }
      
      // 성공 메시지 표시
      showNotification(`${category} 이미지가 저장되었습니다!`);
      
      // 코디 앱으로 이동 (선택사항)
      setTimeout(() => {
        if (confirm('코디 앱으로 이동하시겠습니까?')) {
          window.open('https://your-cody-app.com', '_blank');
        }
      }, 1000);
    };
    
    // 알림 표시 함수
    const showNotification = (message: string) => {
      const notification = document.createElement('div');
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 12px 20px;
        border-radius: 6px;
        z-index: 10001;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      `;
      notification.textContent = message;
      
      document.body.appendChild(notification);
      
      setTimeout(() => {
        notification.remove();
      }, 3000);
    };
    
    // 팔레트 숨기기
    const hidePalette = () => {
      if (palette) {
        palette.style.display = 'none';
      }
    };
    
    // 팔레트 표시
    const showPalette = (x: number, y: number) => {
      if (palette) {
        palette.style.left = `${x}px`;
        palette.style.top = `${y}px`;
        palette.style.display = 'block';
      }
    };
    
    // 팔레트 생성 및 DOM에 추가
    const palette = createQuickSelectPalette();
    document.body.appendChild(palette);
    
    let currentHoveredImage: HTMLImageElement | null = null;
    let hideTimeout: NodeJS.Timeout;
    
    // 이미지 hover 이벤트 리스너
    const handleImageHover = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      
      if (target.tagName === 'IMG') {
        currentHoveredImage = target as HTMLImageElement;
        
        // 기존 타이머 클리어
        clearTimeout(hideTimeout);
        
        // 팔레트 표시
        const rect = target.getBoundingClientRect();
        const x = rect.left + window.scrollX;
        const y = rect.bottom + window.scrollY + 10;
        
        showPalette(x, y);
      }
    };
    
    // 이미지 leave 이벤트 리스너
    const handleImageLeave = () => {
      hideTimeout = setTimeout(() => {
        hidePalette();
      }, 300);
    };
    
    // 팔레트 hover 시 숨김 방지
    const handlePaletteHover = () => {
      clearTimeout(hideTimeout);
    };
    
    const handlePaletteLeave = () => {
      hidePalette();
    };
    
    // 이벤트 리스너 등록
    document.addEventListener('mouseover', handleImageHover);
    document.addEventListener('mouseout', handleImageLeave);
    palette.addEventListener('mouseenter', handlePaletteHover);
    palette.addEventListener('mouseleave', handlePaletteLeave);
    
    // 스크롤 시 팔레트 숨김
    document.addEventListener('scroll', hidePalette);
    
    // ESC 키로 팔레트 숨김
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        hidePalette();
      }
    });
  },
});
