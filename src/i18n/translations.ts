import i18n from 'i18n-js';

const translations = {
  en: {
    // Tabs
    home: 'Home',
    national: 'National',
    international: 'International',
    bookmarks: 'Bookmarks',
    settings: 'Settings',
    // Regions
    region_ap: 'Andhra Pradesh',
    region_tg: 'Telangana',
    region_national: 'National',
    region_international: 'International',
    // Categories
    cat_general: 'General',
    cat_business: 'Business',
    cat_sports: 'Sports',
    cat_entertainment: 'Entertainment',
    cat_technology: 'Technology',
    cat_health: 'Health',
    cat_spiritual: 'Spiritual',
    // Common
    loading: 'Loading...',
    error: 'Error loading articles',
    retry: 'Retry',
    pull_to_refresh: 'Pull to refresh',
    no_articles: 'No articles found',
    read_more: 'Read more',
    share: 'Share',
    bookmark: 'Bookmark',
    bookmarked: 'Bookmarked',
    remove_bookmark: 'Remove bookmark',
    language: 'Language',
    english: 'English',
    telugu: 'తెలుగు',
    theme: 'Theme',
    dark_mode: 'Dark mode',
    light_mode: 'Light mode',
    about: 'About',
    version: 'Version',
    offline: 'Offline - showing cached articles',
    breaking: 'BREAKING',
    just_now: 'Just now',
    minutes_ago: '{{count}} min ago',
    hours_ago: '{{count}} hrs ago',
    days_ago: '{{count}} days ago'
  },
  te: {
    home: 'హోమ్',
    national: 'జాతీయ',
    international: 'అంతర్జాతీయ',
    bookmarks: 'బుక్‌మార్క్స్',
    settings: 'సెట్టింగ్స్',
    region_ap: 'ఆంధ్రప్రదేశ్',
    region_tg: 'తెలంగాణ',
    region_national: 'జాతీయ',
    region_international: 'అంతర్జాతీయ',
    cat_general: 'సాధారణ',
    cat_business: 'వ్యాపారం',
    cat_sports: 'క్రీడలు',
    cat_entertainment: 'వినోదం',
    cat_technology: 'టెక్నాలజీ',
    cat_health: 'ఆరోగ్యం',
    cat_spiritual: 'అధ్యాత్మికం',
    loading: 'లోడ్ అవుతోంది...',
    error: 'వచనాలు లోడ్ చేయడంలో లోపం',
    retry: 'మరోసారి ప్రయత్నించండి',
    pull_to_refresh: 'రిఫ్రెష్ చేయడానికి ల تاجility చేయండి',
    no_articles: 'వచనాలు లేవు',
    read_more: 'మరింత చదవండి',
    share: 'షేర్ చేయండి',
    bookmark: 'బుక్‌మార్క్',
    bookmarked: 'బుక్‌మార్క్ చేయబడింది',
    remove_bookmark: 'బుక్‌మార్క్ తొలగించండి',
    language: 'భాష',
    english: 'English',
    telugu: 'తెలుగు',
    theme: 'థీమ్',
    dark_mode: 'డార్క్ మోడ్',
    light_mode: 'లైట్ మోడ్',
    about: 'గురించి',
    version: 'వెర్షన్',
    offline: 'ఆఫ్లైన్ - క్యాష్ చేయబడిన వచనాలు చూపిస్తున్నాము',
    breaking: 'బ్రేకింగ్',
    just_now: 'ఇప్పుడే',
    minutes_ago: '{{count}} నిమిషాలు క్రితం',
    hours_ago: '{{count}} గంటలు క్రితం',
    days_ago: '{{count}} రోజులు క్రితం'
  }
};

i18n.translations = translations;
i18n.locale = 'en';
i18n.fallbacks = true;

export default i18n;