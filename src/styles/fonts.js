/**
 * Self-hosted webfonts (no third-party font CDN, so the site also loads where
 * Google Fonts is unreachable). The CJK families are sliced by unicode-range:
 * the browser only downloads the slices a page actually uses.
 */
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/fraunces/opsz-italic.css';
import '@fontsource-variable/manrope/wght.css';
import '@fontsource/noto-serif-sc/600.css';
import '@fontsource/ma-shan-zheng/400.css';
// Persian (the native-language card and the contact greeting).
import '@fontsource/vazirmatn/arabic-400.css';
