// Known third-party trackers / non-essential services.
// Loading any of these before the visitor consents is a typical
// ePrivacy Directive Art. 5(3) + GDPR Art. 6/7 problem.
export const TRACKER_DOMAINS = [
  { pattern: /google-analytics\.com|googletagmanager\.com\/gtag|analytics\.google\.com/i, name: 'Google Analytics', category: 'analytics' },
  { pattern: /googletagmanager\.com\/gtm\.js/i, name: 'Google Tag Manager', category: 'tag-manager' },
  { pattern: /doubleclick\.net|googlesyndication\.com|googleadservices\.com/i, name: 'Google Ads / DoubleClick', category: 'advertising' },
  { pattern: /connect\.facebook\.net|facebook\.com\/tr/i, name: 'Meta Pixel', category: 'advertising' },
  { pattern: /static\.hotjar\.com|script\.hotjar\.com/i, name: 'Hotjar', category: 'session-recording' },
  { pattern: /clarity\.ms/i, name: 'Microsoft Clarity', category: 'session-recording' },
  { pattern: /bat\.bing\.com/i, name: 'Microsoft Advertising (UET)', category: 'advertising' },
  { pattern: /snap\.licdn\.com|px\.ads\.linkedin\.com/i, name: 'LinkedIn Insight Tag', category: 'advertising' },
  { pattern: /analytics\.tiktok\.com/i, name: 'TikTok Pixel', category: 'advertising' },
  { pattern: /static\.ads-twitter\.com|analytics\.twitter\.com/i, name: 'X (Twitter) Pixel', category: 'advertising' },
  { pattern: /cdn\.segment\.com/i, name: 'Segment', category: 'analytics' },
  { pattern: /cdn\.mxpnl\.com|mixpanel\.com/i, name: 'Mixpanel', category: 'analytics' },
  { pattern: /cdn\.amplitude\.com/i, name: 'Amplitude', category: 'analytics' },
  { pattern: /js\.hs-scripts\.com|js\.hs-analytics\.net/i, name: 'HubSpot', category: 'marketing' },
  { pattern: /widget\.intercom\.io|js\.intercomcdn\.com/i, name: 'Intercom', category: 'marketing' },
  { pattern: /fullstory\.com\/s\/fs\.js|edge\.fullstory\.com/i, name: 'FullStory', category: 'session-recording' },
  { pattern: /cdn\.heapanalytics\.com/i, name: 'Heap', category: 'analytics' },
  { pattern: /youtube\.com\/embed(?!.*nocookie)/i, name: 'YouTube embed (non-privacy mode)', category: 'embedded-content' },
  { pattern: /fonts\.googleapis\.com|fonts\.gstatic\.com/i, name: 'Google Fonts (remote)', category: 'cdn-ip-transfer' },
];

// Cookie names that are almost always non-essential.
export const NON_ESSENTIAL_COOKIES = [
  { pattern: /^_ga($|_)/, name: 'Google Analytics' },
  { pattern: /^_gid$/, name: 'Google Analytics' },
  { pattern: /^_gcl_/, name: 'Google Ads conversion linker' },
  { pattern: /^_fbp$|^fr$/, name: 'Meta Pixel' },
  { pattern: /^_hj/, name: 'Hotjar' },
  { pattern: /^_clck$|^_clsk$|^MUID$/, name: 'Microsoft Clarity / Ads' },
  { pattern: /^IDE$|^test_cookie$/, name: 'DoubleClick' },
  { pattern: /^li_|^bcookie$|^lidc$/, name: 'LinkedIn' },
  { pattern: /^_ttp$/, name: 'TikTok' },
  { pattern: /^ajs_/, name: 'Segment' },
  { pattern: /^mp_/, name: 'Mixpanel' },
  { pattern: /^hubspotutk$|^__hs/, name: 'HubSpot' },
  { pattern: /^(track|tracking|ad|ads|marketing|utm)[_-]?/i, name: 'Tracking/marketing (by name)' },
];
