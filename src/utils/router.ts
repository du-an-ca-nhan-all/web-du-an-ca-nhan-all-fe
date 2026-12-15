import { createContext, createElement, useContext, useMemo, useSyncExternalStore } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import {
  ADMIN_MODULES,
  DEFAULT_MODULE_ID,
  type AdminModuleId,
} from '../config/modules';

export type GitHubSubTab =
  | 'repositories'
  | 'organizations'
  | 'upload'
  | 'root-domains'
  | 'tokens';

export type GitHubDomainFilter = 'all' | 'with_domain' | 'no_domain';

export type VideosSubTab =
  | 'catalog'
  | 'urls'
  | 'categories'
  | 'viet69-explorer'
  | 'viet69-pipeline'
  | 'settings';

export const DEFAULT_GITHUB_TAB: GitHubSubTab = 'repositories';
export const DEFAULT_GITHUB_DOMAIN_FILTER: GitHubDomainFilter = 'no_domain';
export const DEFAULT_VIDEOS_TAB: VideosSubTab = 'catalog';

const VALID_MODULE_IDS = new Set<string>(ADMIN_MODULES.map((mod) => mod.id));
const VALID_GITHUB_TABS = new Set<string>([
  'repositories',
  'organizations',
  'upload',
  'root-domains',
  'tokens',
]);
const VALID_VIDEOS_TABS = new Set<string>([
  'catalog',
  'urls',
  'categories',
  'viet69-explorer',
  'viet69-pipeline',
  'settings',
]);

const NAVIGATE_EVENT = 'sac:navigate';

export interface AppRoute {
  moduleId: AdminModuleId;
  serviceFilter: string;
  githubTab: GitHubSubTab;
  githubOrg: string;
  githubDomainFilter: GitHubDomainFilter;
  githubSuperTokenOnly: boolean;
  videosTab: VideosSubTab;
  videosCategory: string;
  videosType: string;
  isCanonical: boolean;
}

export interface BuildAppUrlInput {
  moduleId: AdminModuleId;
  serviceFilter?: string;
  githubTab?: GitHubSubTab;
  githubOrg?: string;
  githubDomainFilter?: GitHubDomainFilter;
  githubSuperTokenOnly?: boolean;
  videosTab?: VideosSubTab;
  videosCategory?: string;
  videosType?: string;
}

const ServerUrlContext = createContext<string>(`/${DEFAULT_MODULE_ID}`);

export function RouterProvider({
  initialUrl,
  children,
}: {
  initialUrl?: string;
  children: ReactNode;
}) {
  return createElement(
    ServerUrlContext.Provider,
    { value: initialUrl || `/${DEFAULT_MODULE_ID}` },
    children
  );
}

function getLocationSnapshot(): string {
  if (typeof window === 'undefined') return `/${DEFAULT_MODULE_ID}`;
  return `${window.location.pathname}${window.location.search}`;
}

function subscribeToLocation(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('popstate', callback);
  window.addEventListener(NAVIGATE_EVENT, callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener(NAVIGATE_EVENT, callback);
  };
}

export function buildAppUrl(input: BuildAppUrlInput): string {
  const params = new URLSearchParams();

  if (input.moduleId === 'accounts') {
    const service = input.serviceFilter?.trim();
    if (service && service !== 'all') {
      params.set('service', service);
    }
    const qs = params.toString();
    return qs ? `/accounts?${qs}` : '/accounts';
  }

  if (input.moduleId === 'github-upload') {
    const tab = input.githubTab ?? DEFAULT_GITHUB_TAB;
    if (tab === 'repositories') {
      const org = input.githubOrg?.trim();
      if (org) params.set('org', org);
      if (
        input.githubDomainFilter &&
        input.githubDomainFilter !== DEFAULT_GITHUB_DOMAIN_FILTER
      ) {
        params.set('domain', input.githubDomainFilter);
      }
    } else if (tab === 'tokens') {
      if (input.githubSuperTokenOnly) {
        params.set('super', '1');
      }
    }
    const qs = params.toString();
    return qs ? `/github-upload/${tab}?${qs}` : `/github-upload/${tab}`;
  }

  if (input.moduleId === 'videos-manage') {
    const tab = input.videosTab ?? DEFAULT_VIDEOS_TAB;
    if (tab === 'catalog') {
      const cat = input.videosCategory?.trim();
      if (cat) params.set('category', cat);
      const videoType = input.videosType?.trim();
      if (videoType) params.set('type', videoType);
    } else if (tab === 'urls') {
      const videoType = input.videosType?.trim();
      if (videoType) params.set('type', videoType);
    }
    const qs = params.toString();
    return qs ? `/videos-manage/${tab}?${qs}` : `/videos-manage/${tab}`;
  }

  return `/${input.moduleId}`;
}

export function parseAppRoute(locationStr: string): AppRoute {
  const queryIdx = locationStr.indexOf('?');
  const rawPathname = (queryIdx >= 0 ? locationStr.slice(0, queryIdx) : locationStr) || '/';
  const rawSearch = queryIdx >= 0 ? locationStr.slice(queryIdx + 1) : '';
  const segments = rawPathname
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .filter(Boolean);
  const params = new URLSearchParams(rawSearch);

  const firstSegment = segments[0] ?? '';
  const hasValidModule = VALID_MODULE_IDS.has(firstSegment);
  const moduleId: AdminModuleId = hasValidModule
    ? (firstSegment as AdminModuleId)
    : DEFAULT_MODULE_ID;

  let serviceFilter = 'all';
  let githubTab: GitHubSubTab = DEFAULT_GITHUB_TAB;
  let githubOrg = '';
  let githubDomainFilter: GitHubDomainFilter = DEFAULT_GITHUB_DOMAIN_FILTER;
  let githubSuperTokenOnly = false;
  let videosTab: VideosSubTab = DEFAULT_VIDEOS_TAB;
  let videosCategory = '';
  let videosType = '';

  if (moduleId === 'accounts') {
    serviceFilter = params.get('service')?.trim() || 'all';
  } else if (moduleId === 'github-upload') {
    const secondSegment = segments[1] ?? '';
    if (VALID_GITHUB_TABS.has(secondSegment)) {
      githubTab = secondSegment as GitHubSubTab;
    }

    if (githubTab === 'repositories') {
      githubOrg = params.get('org')?.trim() || '';
      const rawDomain = params.get('domain');
      if (
        rawDomain === 'all' ||
        rawDomain === 'with_domain' ||
        rawDomain === 'no_domain'
      ) {
        githubDomainFilter = rawDomain;
      }
    } else if (githubTab === 'tokens') {
      const rawSuper = params.get('super');
      githubSuperTokenOnly = rawSuper === '1' || rawSuper === 'true';
    }
  } else if (moduleId === 'videos-manage') {
    const secondSegment = segments[1] ?? '';
    if (VALID_VIDEOS_TABS.has(secondSegment)) {
      videosTab = secondSegment as VideosSubTab;
    }

    if (videosTab === 'catalog') {
      videosCategory = params.get('category')?.trim() || '';
      videosType = params.get('type')?.trim() || '';
    } else if (videosTab === 'urls') {
      videosType = params.get('type')?.trim() || '';
    }
  }

  const canonicalUrl = buildAppUrl({
    moduleId,
    serviceFilter,
    githubTab,
    githubOrg,
    githubDomainFilter,
    githubSuperTokenOnly,
    videosTab,
    videosCategory,
    videosType,
  });

  const normalizedCurrent = rawSearch ? `${rawPathname}?${rawSearch}` : rawPathname;

  return {
    moduleId,
    serviceFilter,
    githubTab,
    githubOrg,
    githubDomainFilter,
    githubSuperTokenOnly,
    videosTab,
    videosCategory,
    videosType,
    isCanonical: hasValidModule && normalizedCurrent === canonicalUrl,
  };
}

export function navigateTo(url: string, options?: { replace?: boolean }): void {
  if (typeof window === 'undefined') return;
  const current = `${window.location.pathname}${window.location.search}`;
  if (current === url) return;

  if (options?.replace) {
    window.history.replaceState(null, '', url);
  } else {
    window.history.pushState(null, '', url);
  }
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
}

export function isModifiedLinkEvent(event: MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
}

export function useAppRoute(): {
  route: AppRoute;
  navigate: typeof navigateTo;
} {
  const serverUrl = useContext(ServerUrlContext);
  const locationStr = useSyncExternalStore(
    subscribeToLocation,
    getLocationSnapshot,
    () => serverUrl
  );
  const route = useMemo(() => parseAppRoute(locationStr), [locationStr]);

  return { route, navigate: navigateTo };
}
