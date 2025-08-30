var content=(function(){"use strict";function L(n){return n}const b={matches:["<all_urls>"],main(){console.log("Cody Maker Extension loaded");const n=()=>{const i=document.createElement("div");return i.id="cody-quick-select-palette",i.style.cssText=`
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
      `,[{name:"상의",color:"#ff6b6b",icon:"👕"},{name:"하의",color:"#4ecdc4",icon:"👖"},{name:"아우터",color:"#45b7d1",icon:"🧥"},{name:"신발",color:"#96ceb4",icon:"👟"}].forEach(r=>{const a=document.createElement("button");a.innerHTML=`${r.icon} ${r.name}`,a.style.cssText=`
          display: block;
          width: 100%;
          padding: 8px 12px;
          margin: 2px 0;
          border: none;
          border-radius: 6px;
          background: ${r.color}20;
          color: ${r.color};
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
          text-align: left;
        `,a.addEventListener("mouseenter",()=>{a.style.background=`${r.color}40`}),a.addEventListener("mouseleave",()=>{a.style.background=`${r.color}20`}),a.addEventListener("click",()=>{v&&e(v,r.name),o()}),i.appendChild(a)}),i},e=(i,s)=>{const r={src:i.src,alt:i.alt||"이미지",category:s,timestamp:Date.now(),url:window.location.href};typeof window.chrome<"u"&&window.chrome.storage&&window.chrome.storage.local.get(["cody-saved-images"],a=>{const h=a["cody-saved-images"]||[];h.push(r),window.chrome.storage.local.set({"cody-saved-images":h})}),t(`${s} 이미지가 저장되었습니다!`),setTimeout(()=>{confirm("코디 앱으로 이동하시겠습니까?")&&window.open("https://your-cody-app.com","_blank")},1e3)},t=i=>{const s=document.createElement("div");s.style.cssText=`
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
      `,s.textContent=i,document.body.appendChild(s),setTimeout(()=>{s.remove()},3e3)},o=()=>{c&&(c.style.display="none")},l=(i,s)=>{c&&(c.style.left=`${i}px`,c.style.top=`${s}px`,c.style.display="block")},c=n();document.body.appendChild(c);let v=null,w;const I=i=>{const s=i.target;if(s.tagName==="IMG"){v=s,clearTimeout(w);const r=s.getBoundingClientRect(),a=r.left+window.scrollX,h=r.bottom+window.scrollY+10;l(a,h)}},T=()=>{w=setTimeout(()=>{o()},300)},y=()=>{clearTimeout(w)},C=()=>{o()};document.addEventListener("mouseover",I),document.addEventListener("mouseout",T),c.addEventListener("mouseenter",y),c.addEventListener("mouseleave",C),document.addEventListener("scroll",o),document.addEventListener("keydown",i=>{i.key==="Escape"&&o()})}},f=globalThis.browser?.runtime?.id?globalThis.browser:globalThis.chrome;function d(n,...e){}const E={debug:(...n)=>d(console.debug,...n),log:(...n)=>d(console.log,...n),warn:(...n)=>d(console.warn,...n),error:(...n)=>d(console.error,...n)};class p extends Event{constructor(e,t){super(p.EVENT_NAME,{}),this.newUrl=e,this.oldUrl=t}static EVENT_NAME=g("wxt:locationchange")}function g(n){return`${f?.runtime?.id}:content:${n}`}function x(n){let e,t;return{run(){e==null&&(t=new URL(location.href),e=n.setInterval(()=>{let o=new URL(location.href);o.href!==t.href&&(window.dispatchEvent(new p(o,t)),t=o)},1e3))}}}class u{constructor(e,t){this.contentScriptName=e,this.options=t,this.abortController=new AbortController,this.isTopFrame?(this.listenForNewerScripts({ignoreFirstEvent:!0}),this.stopOldScripts()):this.listenForNewerScripts()}static SCRIPT_STARTED_MESSAGE_TYPE=g("wxt:content-script-started");isTopFrame=window.self===window.top;abortController;locationWatcher=x(this);receivedMessageIds=new Set;get signal(){return this.abortController.signal}abort(e){return this.abortController.abort(e)}get isInvalid(){return f.runtime.id==null&&this.notifyInvalidated(),this.signal.aborted}get isValid(){return!this.isInvalid}onInvalidated(e){return this.signal.addEventListener("abort",e),()=>this.signal.removeEventListener("abort",e)}block(){return new Promise(()=>{})}setInterval(e,t){const o=setInterval(()=>{this.isValid&&e()},t);return this.onInvalidated(()=>clearInterval(o)),o}setTimeout(e,t){const o=setTimeout(()=>{this.isValid&&e()},t);return this.onInvalidated(()=>clearTimeout(o)),o}requestAnimationFrame(e){const t=requestAnimationFrame((...o)=>{this.isValid&&e(...o)});return this.onInvalidated(()=>cancelAnimationFrame(t)),t}requestIdleCallback(e,t){const o=requestIdleCallback((...l)=>{this.signal.aborted||e(...l)},t);return this.onInvalidated(()=>cancelIdleCallback(o)),o}addEventListener(e,t,o,l){t==="wxt:locationchange"&&this.isValid&&this.locationWatcher.run(),e.addEventListener?.(t.startsWith("wxt:")?g(t):t,o,{...l,signal:this.signal})}notifyInvalidated(){this.abort("Content script context invalidated"),E.debug(`Content script "${this.contentScriptName}" context invalidated`)}stopOldScripts(){window.postMessage({type:u.SCRIPT_STARTED_MESSAGE_TYPE,contentScriptName:this.contentScriptName,messageId:Math.random().toString(36).slice(2)},"*")}verifyScriptStartedEvent(e){const t=e.data?.type===u.SCRIPT_STARTED_MESSAGE_TYPE,o=e.data?.contentScriptName===this.contentScriptName,l=!this.receivedMessageIds.has(e.data?.messageId);return t&&o&&l}listenForNewerScripts(e){let t=!0;const o=l=>{if(this.verifyScriptStartedEvent(l)){this.receivedMessageIds.add(l.data.messageId);const c=t;if(t=!1,c&&e?.ignoreFirstEvent)return;this.notifyInvalidated()}};addEventListener("message",o),this.onInvalidated(()=>removeEventListener("message",o))}}function $(){}function m(n,...e){}const S={debug:(...n)=>m(console.debug,...n),log:(...n)=>m(console.log,...n),warn:(...n)=>m(console.warn,...n),error:(...n)=>m(console.error,...n)};return(async()=>{try{const{main:n,...e}=b,t=new u("content",e);return await n(t)}catch(n){throw S.error('The content script "content" crashed on startup!',n),n}})()})();
content;