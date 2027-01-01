// Client-Side History API Router (with hash fallback support)
(function (global) {
  function getRoute() {
    const hash = window.location.hash || '';
    if (hash.startsWith('#/')) {
      return hash.slice(1).split('?')[0];
    }
    const path = window.location.pathname || '/';
    return path === '/index.html' ? '/' : path;
  }

  function getQueryParam(key) {
    const hash = window.location.hash || '';
    const qIdx = hash.indexOf('?');
    if (qIdx !== -1) {
      return new URLSearchParams(hash.slice(qIdx + 1)).get(key);
    }
    return new URLSearchParams(window.location.search).get(key);
  }

  function navigate(route, replace = false) {
    const clean = route.startsWith('/') ? route : '/' + route;
    if (window.location.protocol === 'file:') {
      window.location.hash = '#' + clean;
    } else {
      if (replace) window.history.replaceState({}, '', clean);
      else window.history.pushState({}, '', clean);
      window.dispatchEvent(new Event('routechange'));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  global.LogicCraftRouter = {
    getRoute,
    getQueryParam,
    navigate
  };
})(window);
