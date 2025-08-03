export class JavaScriptService {
  /**
   * 生成标准版 JavaScript 代码
   */
  static generateStandardScript(baseUrl: string): string {
    return `(function(){
  console.info('AnalyEdge v1.0.0 - ${baseUrl}');

  const script = document.currentScript;
  let dataBaseUrl = script.getAttribute('data-base-url');
  let dataPagePvId = script.getAttribute('data-page-pv-id');
  let dataPageUvId = script.getAttribute('data-page-uv-id');

  const AnalyEdge = {};
  AnalyEdge.version = '1.0.0';
  let BASE_API_PATH = '${baseUrl}';

  AnalyEdge.page_pv_id = "page_pv";
  AnalyEdge.page_uv_id = "page_uv";

  if(dataBaseUrl) {
    BASE_API_PATH = dataBaseUrl;
  }
  if(dataPagePvId) {
    AnalyEdge.page_pv_id = dataPagePvId;
  }
  if(dataPageUvId) {
    AnalyEdge.page_uv_id = dataPageUvId;
  }

  AnalyEdge.init = async function () {
    const thisPage = getLocation(window.location.href);
    const pagePvEle = document.getElementById(AnalyEdge.page_pv_id);
    const pageUvEle = document.getElementById(AnalyEdge.page_uv_id);

    const queryData = {
      url: thisPage.pathname,
      hostname: thisPage.hostname,
      referrer: document.referrer
    }

    if (pagePvEle) {
      queryData.pv = true;
    }
    if (pageUvEle) {
      queryData.uv = true;
    }

    await fetchJson(\`\${BASE_API_PATH}/api/visit\`, queryData)
      .then((res) => {
        if (res.ret != 'OK') {
          console.error('AnalyEdge error:', res.message);
          return;
        }
        const resData = res.data;
        if (pagePvEle) {
          pagePvEle.innerText = resData.pv;
        }
        if (pageUvEle) {
          pageUvEle.innerText = resData.uv;
        }
      })
      .catch((err) => {
        console.log("AnalyEdge fetch error:", err);
      });
  };

  function fetchJson(url, data) {
    return new Promise((resolve) => {
      fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })
      .then(res => res.json())
      .then(function(data) {
        resolve(data);
      })
      .catch(err => {
        console.error(err);
      });
    });
  }

  const getLocation = function(href) {
    const l = document.createElement("a");
    l.href = href;
    return l;
  };

  if (typeof window !== 'undefined') {
    AnalyEdge.init();
    window.AnalyEdge = AnalyEdge;
  }
})();`;
  }

  /**
   * 生成压缩版 JavaScript 代码
   */
  static generateMinifiedScript(baseUrl: string): string {
    return `(function(){'use strict';console.info('AnalyEdge v1.0.0 - ${baseUrl}');const s=document.currentScript;let u=s.getAttribute('data-base-url'),p=s.getAttribute('data-page-pv-id'),v=s.getAttribute('data-page-uv-id');const A={version:'1.0.0'};let b='${baseUrl}';A.p='page_pv';A.v='page_uv';if(u)b=u;if(p)A.p=p;if(v)A.v=v;A.init=async function(){try{const l=parseURL(window.location.href),pe=document.getElementById(A.p),ve=document.getElementById(A.v),d={url:l.pathname,hostname:l.hostname,referrer:document.referrer};if(pe)d.pv=true;if(ve)d.uv=true;const r=await fetch(\`\${b}/api/visit\`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(res=>res.json());if(r.ret==='OK'){if(pe&&r.data.pv!==undefined)pe.textContent=r.data.pv;if(ve&&r.data.uv!==undefined)ve.textContent=r.data.uv;}else{console.error('AnalyEdge error:',r.message);}}catch(e){console.error('AnalyEdge init failed:',e);}};function parseURL(href){const a=document.createElement('a');a.href=href;return{hostname:a.hostname,pathname:a.pathname};}if(typeof window!=='undefined'){window.AnalyEdge=A;A.init();}})();`;
  }

  /**
   * 获取 JavaScript 响应头
   */
  static getJavaScriptHeaders(isMinified: boolean = false): Record<string, string> {
    const maxAge = isMinified ? 3600 : 1800; // 压缩版缓存1小时，标准版缓存30分钟
    
    return {
      'Content-Type': 'application/javascript',
      'Cache-Control': `public, max-age=${maxAge}`
    };
  }
}
