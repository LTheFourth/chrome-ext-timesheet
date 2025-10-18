
export function injectCustomScript(scriptFile: string, injectId: string) {

    const INJECT_ID = injectId;
    const INJECT_FILE = scriptFile;
  
    function getRuntimeURL(path: string) {
      // support both browser and chrome namespaces
      const runtime =
        (window as any).browser?.runtime || (window as any).chrome?.runtime;
      return runtime ? runtime.getURL(path) : path;
    }
  
    function injectOnce() {
      if (document.getElementById(INJECT_ID)) return;
      const src = getRuntimeURL(INJECT_FILE);
      const s = document.createElement("script");
      s.id = INJECT_ID;
      s.type = "text/javascript";
      s.src = src;
      s.async = false; // ensure it runs in order if needed
      const parent = document.head || document.documentElement;
      parent.prepend(s);
    }
  
    try {
      injectOnce();
    } catch (err) {
      console.error("content.ts injection failed", err);
    }
  
    window.addEventListener("unload", () => {
      const n = document.getElementById(INJECT_ID);
      if (n && n.parentNode) n.parentNode.removeChild(n);
    });
  }

  export function unloadScript(injectId: string) {
    try {
      console.info('unloading injected script')
      const n = document.getElementById(injectId);
      if (n && n.parentNode) n.parentNode.removeChild(n);
    } catch (error) {
      console.error("content.ts unload failed", error);
    }
  }