const content = new Set(['brag.wtf','listed.as','listof.tools','published.as','runaround.xyz','semantic.news','spacetime.events','speccommons.org','specify.fyi','tropes.wtf','unfurls.to']);
export const sites = [
  'bioz.one','brag.wtf','briefs.fyi','early.cx','ignoti.net','incognita.earth','listed.as',
  'listof.tools','published.as','pwahelp.org','quidubi.com','runaround.xyz',
  'sanitycheck.horse','semantic.news','spacetime.events','speccommons.org','specify.fyi',
  'spider.baby','tropes.wtf','unfurls.to','wirega.me','yousit.app',
  'glipitch.github.io/charts','glipitch.github.io/games','glipitch.github.io/hnwasm',
].map(id => {
  const base = new URL('https://' + id + '/');
  return {id, origin:base.origin, host:base.hostname, prefix:base.pathname,
    changeBatch:id==='semantic.news'?32:8,
    sitemap:new URL(id==='runaround.xyz'?'map.xml':'sitemap.xml',base).href,
    interval:content.has(id)?300:3600, publicPaths:['listof.tools','speccommons.org'].includes(id)?['/api']:[], cloudflare:!id.startsWith('glipitch.github.io/')};
});
