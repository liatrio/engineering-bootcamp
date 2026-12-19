import type { DocsifyConfig } from './types';

// Must be the first import in src/index.ts so registerPlugin() in the other
// modules, and the third-party plugins in ./third-party.ts (which prepend
// themselves to window.$docsify.plugins as an import side effect and throw
// if window.$docsify is missing), find the config set here.
const config: DocsifyConfig = {
  name: "Liatrio's Engineering Bootcamp",
  repo: 'liatrio/engineering-bootcamp',
  loadSidebar: true,
  collapsibleSidebarGroups: true,
  basePath: '/docs/',
  maxLevel: 0,
  auto2top: true,
  search: 'auto',
  pagination: {
    previousText: 'Previous Page',
    nextText: 'Next Page',
    crossChapter: true,
  },
  alias: {
    '/.*/_sidebar.md': '/_sidebar.md',
  },
};

window.$docsify = config;
