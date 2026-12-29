/**
 * LEDGR /app-nav.js
 * Unified app navigation — desktop bar + identity cluster + mobile slide nav.
 * Self-contained IIFE. No external dependencies.
 *
 * Usage:
 *   <script src="/app-nav.js"></script>
 *   <script>AppNav.init({ active: 'feed' });</script>
 *
 * API:
 *   AppNav.init({ active, showCta })  — render and inject nav
 *   AppNav.open()                     — open slide nav
 *   AppNav.close()                    — close slide nav
 *   AppNav.logout()                   — clear auth keys and redirect to /
 *   AppNav.goToProfile()              — navigate to /tipster?u=username
 *   AppNav.setNotifBadge(count)       — update bell badge count
 *   AppNav.toggleDropdown(evt)        — toggle profile dropdown
 *   AppNav.closeDropdown()            — close profile dropdown
 *   AppNav.toggleMore(evt)            — toggle "More" dropdown
 *   AppNav.closeMore()                — close "More" dropdown
 */
(function () {
  'use strict';

  // ── ICONS — linear/stroke style, 24x24 viewBox, currentColor ────────────────
  var _ICONS = {
    home:          '<path d="M3 9.5 12 2l9 7.5"/><path d="M5 9.5V21a1 1 0 0 0 1 1h3v-6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6h3a1 1 0 0 0 1-1V9.5"/>',
    leaderboard:   '<path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>',
    feed:          '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    dashboard:     '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    profile:       '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    progress:      '<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
    badges:        '<circle cx="12" cy="8" r="7"/><path d="M8.21 13.89 7 23l5-3 5 3-1.21-9.12"/>',
    archetypes:    '<circle cx="12" cy="12" r="10"/><path d="M14.31 8 20.05 17.94"/><path d="M9.69 8h11.48"/><path d="M7.38 12 13.12 2.06"/><path d="M9.69 16 3.95 6.06"/><path d="M14.31 16H2.83"/><path d="M16.62 12 10.88 21.94"/>',
    settings:      '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.2M12 18.8V21M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M3 12h2.2M18.8 12H21M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
    'hall-of-fame':'<path d="M7 3h10v4a5 5 0 0 1-10 0z"/><path d="M7 4H4v2a3 3 0 0 0 3 3"/><path d="M17 4h3v2a3 3 0 0 1-3 3"/><path d="M12 12v4"/><path d="M9 21h6"/><path d="M9.5 17h5l.6 4H8.9z"/>',
    compare:       '<path d="M7 3v14"/><path d="M4 14l3 3 3-3"/><path d="M17 21V7"/><path d="M14 10l3-3 3 3"/>',
    simulator:     '<path d="M9 2h6"/><path d="M10 2v6.2L4.6 18a2 2 0 0 0 1.7 3h11.4a2 2 0 0 0 1.7-3L14 8.2V2"/>',
    notifications: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    'tipster-plus':'<circle cx="8.5" cy="7" r="4"/><path d="M1.5 21c1.1-4 3.8-6 7-6s5.9 2 7 6"/><path d="M19 8v6"/><path d="M16 11h6"/>',
    caret:         '<path d="M6 9l6 6 6-6"/>',
    plus:          '<path d="M12 5v14M5 12h14"/>',
    menu:          '<path d="M3 6h18"/><path d="M3 12h18"/><path d="M3 18h18"/>',
    close:         '<path d="M18 6 6 18"/><path d="M6 6l12 12"/>',
    logout:        '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>'
  };

  function _icon(name, size) {
    var s = size || 16;
    var inner = _ICONS[name] || '';
    return '<svg class="an-icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      inner + '</svg>';
  }

  // ── CSS ───────────────────────────────────────────────────────────────────
  var CSS = [
    '.an-icon{flex-shrink:0;display:inline-block;vertical-align:middle}',

    /* Top nav — floating dark-glass dock, logo left / links centered / CTA+identity right */
    'body{padding-top:calc(var(--nav-gap,12px) + var(--nav-h,60px))}',
    '#appNav{',
      'position:fixed;top:var(--nav-gap,12px);left:50%;transform:translateX(-50%);',
      'width:calc(100% - 32px);max-width:1100px;box-sizing:border-box;',
      'z-index:100;',
      'height:var(--nav-h,60px);',
      'display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:16px;',
      'padding:0 20px;',
      'background:rgba(6,16,20,0.55);',
      'backdrop-filter:blur(28px);-webkit-backdrop-filter:blur(28px);',
      'border:1px solid rgba(255,255,255,0.08);',
      'border-radius:16px;',
      'flex-shrink:0;',
    '}',

    '.an-logo{display:flex;align-items:center;gap:8px;text-decoration:none;flex-shrink:0;justify-self:start}',
    '.an-logo-img{width:24px;height:24px;object-fit:contain;flex-shrink:0}',
    '.an-logo-wordmark{',
      'font-family:var(--font-display,"Bebas Neue",sans-serif);',
      'font-size:22px;letter-spacing:3px;color:var(--tx-canvas,#EAF6F1);',
    '}',
    '.an-logo-wordmark .logo-accent{color:var(--ac,#00B388)}',

    '.an-links{display:flex;gap:2px;align-items:center;justify-content:center}',

    '.an-link{',
      'display:flex;align-items:center;gap:0;',
      'color:rgba(255,255,255,.65);font-size:12px;font-weight:500;',
      'text-decoration:none;padding:7px 12px;border-radius:6px;',
      'transition:all .2s;font-family:var(--font-body,"Inter",sans-serif);',
      'cursor:pointer;background:none;border:none;',
    '}',
    '.an-link:hover{color:var(--tx-canvas,#EAF6F1);background:rgba(255,255,255,0.08)}',
    '.an-link.active{color:var(--ac,#00B388);background:var(--acg,rgba(0,179,136,0.1))}',

    '.an-right{display:flex;align-items:center;gap:8px;flex-shrink:0;justify-self:end}',

    /* Identity cluster */
    '.an-identity{display:flex;align-items:center;gap:6px;position:relative}',

    /* Create Pick CTA — mint-azure gradient fill, always visible in the right zone */
    '.an-cta{',
      'display:flex;align-items:center;gap:6px;flex-shrink:0;white-space:nowrap;',
      'background:var(--ac-gradient,linear-gradient(135deg,#00FFB3,#00D9FF));color:var(--tx-on-fill,#061014);',
      'font-size:12px;font-weight:700;font-family:var(--font-body,"Inter",sans-serif);',
      'text-decoration:none;padding:8px 16px;border-radius:8px;',
      'transition:box-shadow .2s,transform .2s;',
    '}',
    '.an-cta:hover{box-shadow:0 4px 16px var(--glow-vivid,rgba(0,255,179,.35));transform:translateY(-1px)}',

    /* Bell button */
    '.an-bell{',
      'position:relative;background:transparent;border:none;',
      'width:34px;height:34px;border-radius:8px;',
      'display:flex;align-items:center;justify-content:center;',
      'color:rgba(255,255,255,.65);cursor:pointer;',
      'transition:all .2s;text-decoration:none;flex-shrink:0;',
    '}',
    '.an-bell:hover{color:var(--tx-canvas,#EAF6F1);background:rgba(255,255,255,0.08)}',
    '.an-bell-badge{',
      'position:absolute;top:3px;right:3px;',
      'background:var(--rd,#f87171);color:#fff;',
      'font-family:var(--font-body,"Inter",sans-serif);',
      'font-size:8px;font-weight:700;',
      'min-width:14px;height:14px;border-radius:999px;',
      'display:none;align-items:center;justify-content:center;',
      'padding:0 3px;line-height:1;pointer-events:none;',
    '}',

    /* User dropdown button */
    '.an-user-btn{',
      'background:transparent;',
      'border:1px solid rgba(255,255,255,0.14);',
      'border-radius:8px;padding:6px 10px;',
      'font-size:12px;font-family:var(--font-body,"Inter",sans-serif);',
      'color:rgba(255,255,255,.65);cursor:pointer;',
      'display:flex;align-items:center;gap:6px;',
      'transition:all .2s;white-space:nowrap;',
    '}',
    '.an-user-btn:hover{color:var(--ac,#00B388);border-color:rgba(0,179,136,0.3)}',
    '.an-user-btn.open{color:var(--ac,#00B388);border-color:rgba(0,179,136,0.3)}',
    '.an-user-caret{opacity:0.6;transition:transform .2s}',
    '.an-user-btn.open .an-user-caret{transform:rotate(180deg)}',

    /* Dropdown panel — solid opaque, never translucent (sits over page content) */
    '.an-dropdown{',
      'position:absolute;top:calc(100% + 8px);right:0;',
      'background:#0A1A17;',
      'border:1px solid var(--bd,rgba(0,179,136,0.18));',
      'border-radius:12px;min-width:184px;',
      'box-shadow:0 16px 48px rgba(0,0,0,0.6);',
      'z-index:400;overflow:hidden;',
      'display:none;padding:4px 0;',
    '}',
    '.an-dropdown.open{display:block;animation:anDropIn .15s ease}',
    '@keyframes anDropIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}',

    '.an-dd-item{',
      'display:flex;align-items:center;gap:10px;',
      'padding:9px 16px;text-decoration:none;',
      'color:var(--mu-canvas,rgba(255,255,255,.55));',
      'font-size:12px;font-family:var(--font-body,"Inter",sans-serif);',
      'transition:background .12s,color .12s;cursor:pointer;',
      'border:none;background:none;width:100%;text-align:left;box-sizing:border-box;',
    '}',
    '.an-dd-item:hover{background:rgba(255,255,255,0.06);color:var(--tx-canvas,#EAF6F1)}',
    '.an-dd-icon{width:16px;text-align:center;flex-shrink:0;opacity:0.85;display:flex;align-items:center;justify-content:center}',
    '.an-dd-sep{height:1px;background:var(--bd,rgba(0,179,136,0.18));margin:3px 0}',
    '.an-dd-logout:hover{color:var(--rd,#f87171)!important}',

    /* Hamburger */
    '.an-ham{',
      'display:none;background:none;border:none;',
      'color:rgba(255,255,255,.75);cursor:pointer;padding:4px 8px;',
      'align-items:center;justify-content:center;',
    '}',

    /* Slide overlay */
    '#appSlideOverlay{',
      'position:fixed;inset:0;',
      'background:rgba(2,6,8,0.75);',
      'z-index:var(--slide-overlay-z,199);',
      'display:none;',
      'backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);',
    '}',
    '#appSlideOverlay.open{display:block}',

    /* Slide nav panel — fully opaque, never lets page content show through */
    '#appSlideNav{',
      'position:fixed;top:0;right:-320px;',
      'width:300px;height:100vh;',
      'background:#061014;',
      'border-left:1px solid var(--bd,rgba(0,179,136,0.18));',
      'z-index:var(--slide-nav-z,200);',
      'transition:right .3s cubic-bezier(.4,0,.2,1);',
      'display:flex;flex-direction:column;overflow:hidden;',
    '}',
    '#appSlideNav.open{right:0}',

    '.an-slide-head{',
      'display:flex;align-items:center;justify-content:space-between;',
      'padding:20px 20px 16px;',
      'border-bottom:1px solid var(--bd,rgba(0,179,136,0.18));',
      'flex-shrink:0;',
    '}',
    '.an-slide-logo{display:flex;align-items:center;gap:8px}',
    '.an-slide-logo img{width:20px;height:20px;object-fit:contain}',
    '.an-slide-logo-text{',
      'font-family:var(--font-display,"Bebas Neue",sans-serif);',
      'font-size:20px;letter-spacing:5px;color:var(--tx-canvas,#EAF6F1);',
    '}',
    '.an-slide-logo-text .logo-accent{color:var(--ac,#00B388)}',
    '.an-slide-close{',
      'background:none;border:none;',
      'color:var(--mu-canvas,rgba(255,255,255,.55));',
      'cursor:pointer;padding:4px 8px;transition:color .2s;',
      'display:flex;align-items:center;justify-content:center;',
    '}',
    '.an-slide-close:hover{color:var(--tx-canvas,#EAF6F1)}',

    '.an-slide-links{',
      'padding:10px 8px;flex:1;overflow-y:auto;',
      'scrollbar-width:thin;scrollbar-color:rgba(0,179,136,0.25) transparent;',
    '}',
    '.an-slide-links::-webkit-scrollbar{width:3px}',
    '.an-slide-links::-webkit-scrollbar-thumb{background:rgba(0,179,136,0.25);border-radius:2px}',

    '.an-snl{',
      'display:flex;align-items:center;gap:12px;',
      'padding:10px 14px;border-radius:10px;',
      'text-decoration:none;transition:background .2s;',
      'margin-bottom:1px;',
      'color:var(--mu-canvas,rgba(255,255,255,.55));font-size:13px;',
      'font-family:var(--font-body,"Inter",sans-serif);',
      'position:relative;',
    '}',
    '.an-snl:hover{background:rgba(255,255,255,0.06);color:var(--tx-canvas,#EAF6F1)}',
    '.an-snl.active{background:var(--acg,rgba(0,179,136,0.1));color:var(--ac,#00B388)}',
    '.an-snl-icon{width:20px;text-align:center;flex-shrink:0;display:flex;align-items:center;justify-content:center}',
    '.an-snl-text{flex:1}',

    /* Divider inside slide nav between groups */
    '.an-snl-divider{',
      'height:1px;background:var(--bd,rgba(0,179,136,0.18));',
      'margin:6px 14px;',
    '}',

    /* Section label inside slide nav */
    '.an-snl-section{',
      'padding:10px 14px 3px;',
      'font-family:var(--font-body,"Inter",sans-serif);font-weight:600;',
      'font-size:10px;letter-spacing:1.5px;color:var(--mu-canvas,rgba(255,255,255,.4));',
    '}',

    /* Create Pick CTA strip */
    '.an-slide-post{',
      'padding:12px 20px;',
      'border-top:1px solid var(--bd,rgba(0,179,136,0.18));',
      'flex-shrink:0;',
    '}',
    '.an-post-cta{',
      'display:flex;align-items:center;justify-content:center;gap:6px;',
      'background:var(--ac-gradient,linear-gradient(135deg,#00FFB3,#00D9FF));color:var(--tx-on-fill,#061014);',
      'text-decoration:none;border-radius:10px;padding:11px;',
      'font-family:var(--font-body,"Inter",sans-serif);',
      'font-size:13px;font-weight:700;letter-spacing:.3px;',
      'transition:box-shadow .2s;',
    '}',
    '.an-post-cta:hover{box-shadow:0 4px 16px var(--glow-vivid,rgba(0,255,179,.35))}',

    '.an-slide-footer{padding:10px 20px 16px;flex-shrink:0}',
    '.an-slide-logout{',
      'display:flex;align-items:center;gap:8px;',
      'background:none;border:none;',
      'color:var(--mu-canvas,rgba(255,255,255,.55));font-size:12px;cursor:pointer;',
      'font-family:var(--font-body,"Inter",sans-serif);',
      'padding:4px 0;transition:color .2s;',
      'width:100%;text-align:left;',
    '}',
    '.an-slide-logout:hover{color:var(--rd,#f87171)}',
    '.an-slide-login{',
      'display:block;text-align:center;',
      'color:var(--ac,#00B388);font-size:12px;',
      'font-family:var(--font-body,"Inter",sans-serif);font-weight:600;',
      'letter-spacing:.3px;padding:4px 0;',
    '}',

    /* "More" dropdown (desktop) */
    '.an-more-wrap{position:relative;display:inline-flex;align-items:center}',
    '.an-more-btn{cursor:pointer}',
    '.an-more-btn.open{color:var(--ac,#00B388);background:var(--acg,rgba(0,179,136,0.1))}',
    '.an-more-dd{left:auto;right:0}',

    /* Responsive */
    '@media(max-width:700px){',
      '.an-links{display:none}',
      '.an-ham{display:flex}',
      '.an-logo-wordmark{display:none}',
      '.an-user-btn{display:none}',
      '.an-cta{display:none}',
    '}'
  ].join('');

  // ── NAV LINK CONFIG ───────────────────────────────────────────────────────
  // group: 'main'    → top bar + mobile PRIMARY section
  //        'profile' → profile dropdown + mobile PROFILE section
  //        'more'    → "More" dropdown + mobile MORE section
  // dynamicUser = true → href computed from logged-in username at render time
  var NAV_LINKS = [
    // ── MAIN — top bar + mobile primary ──────────────────────────────────────
    { href: '/home',        label: 'Home',        icon: 'home',        key: 'home' },
    { href: '/leaderboard', label: 'Leaderboard', icon: 'leaderboard', key: 'leaderboard' },
    { href: '/feed',        label: 'Feed',        icon: 'feed',        key: 'feed' },
    { href: '/dashboard',   label: 'Dashboard',   icon: 'dashboard',   key: 'dashboard' }
  ].map(function (l) { l.group = 'main'; return l; }).concat([
    // ── PROFILE — dropdown + mobile section ──────────────────────────────────
    { href: null,          label: 'Profile',    icon: 'profile',    key: 'profile',    group: 'profile', dynamicUser: true },
    { href: '/progress',   label: 'Progress',   icon: 'progress',   key: 'progress',   group: 'profile' },
    { href: '/badges',     label: 'Badges',     icon: 'badges',     key: 'badges',     group: 'profile' },
    { href: '/archetypes', label: 'Archetypes', icon: 'archetypes', key: 'archetypes', group: 'profile' },
    { href: '/settings',   label: 'Settings',   icon: 'settings',   key: 'settings',   group: 'profile' },
    // ── MORE — dropdown + mobile section ─────────────────────────────────────
    { href: '/hall-of-fame',     label: 'Hall of Fame',     icon: 'hall-of-fame',  key: 'hall-of-fame',     group: 'more' },
    { href: '/compare',          label: 'Compare',          icon: 'compare',       key: 'compare',          group: 'more' },
    { href: '/simulator',        label: 'Simulator',        icon: 'simulator',     key: 'simulator',        group: 'more' },
    { href: '/notifications',    label: 'Notifications',    icon: 'notifications', key: 'notifications',   group: 'more' },
    { href: '/become-a-tipster', label: 'Become a Tipster', icon: 'tipster-plus',  key: 'become-a-tipster', group: 'more' }
  ]);

  var GROUP_LABEL = { profile: 'PROFILE', more: 'MORE' };

  // ── HELPERS ───────────────────────────────────────────────────────────────
  function _readUser() {
    try {
      var raw = localStorage.getItem('ledgr_user') || localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function _initials(username) {
    return username ? username.slice(0, 2).toUpperCase() : '?';
  }

  function _unreadCount() {
    try {
      var items = JSON.parse(localStorage.getItem('ledgr_notifications') || '[]');
      return items.filter(function (n) { return !n.read; }).length;
    } catch (e) { return 0; }
  }

  function _esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function _hrefFor(l, user) {
    if (l.dynamicUser) {
      return user && user.username ? '/tipster?u=' + encodeURIComponent(user.username) : null;
    }
    return l.href;
  }

  // ── ACTIONS ───────────────────────────────────────────────────────────────
  function _logout() {
    ['ledgr_token', 'ledgr_user', 'token', 'user', 'username'].forEach(function (k) {
      localStorage.removeItem(k);
    });
    window.location.href = '/';
  }

  function _open() {
    var nav = document.getElementById('appSlideNav');
    var ov  = document.getElementById('appSlideOverlay');
    if (nav) nav.classList.add('open');
    if (ov)  ov.classList.add('open');
    document.body.style.overflow = 'hidden';
    _closeDropdown();
    _closeMore();
  }

  function _close() {
    var nav = document.getElementById('appSlideNav');
    var ov  = document.getElementById('appSlideOverlay');
    if (nav) nav.classList.remove('open');
    if (ov)  ov.classList.remove('open');
    document.body.style.overflow = '';
  }

  function _goToProfile() {
    var user = _readUser();
    if (user && user.username) {
      window.location.href = '/tipster?u=' + encodeURIComponent(user.username);
    }
  }

  function _toggleDropdown(evt) {
    if (evt) evt.stopPropagation();
    var btn = document.getElementById('appNavUserBtn');
    var dd  = document.getElementById('appNavDropdown');
    if (!btn || !dd) return;
    if (dd.classList.contains('open')) {
      dd.classList.remove('open');
      btn.classList.remove('open');
    } else {
      _closeMore();
      dd.classList.add('open');
      btn.classList.add('open');
    }
  }

  function _toggleMore(evt) {
    if (evt) evt.stopPropagation();
    var btn = document.getElementById('appNavMoreBtn');
    var dd  = document.getElementById('appNavMoreDropdown');
    if (!btn || !dd) return;
    if (dd.classList.contains('open')) {
      dd.classList.remove('open');
      btn.classList.remove('open');
    } else {
      _closeDropdown();
      dd.classList.add('open');
      btn.classList.add('open');
    }
  }

  function _closeMore() {
    var btn = document.getElementById('appNavMoreBtn');
    var dd  = document.getElementById('appNavMoreDropdown');
    if (btn) btn.classList.remove('open');
    if (dd)  dd.classList.remove('open');
  }

  function _closeDropdown() {
    var btn = document.getElementById('appNavUserBtn');
    var dd  = document.getElementById('appNavDropdown');
    if (btn) btn.classList.remove('open');
    if (dd)  dd.classList.remove('open');
  }

  function _setNotifBadge(count) {
    var badges = document.querySelectorAll('.an-notif-badge');
    for (var i = 0; i < badges.length; i++) {
      var el = badges[i];
      if (count > 0) {
        el.textContent = count > 99 ? '99+' : String(count);
        el.style.display = 'inline-flex';
      } else {
        el.style.display = 'none';
      }
    }
  }

  // ── HTML BUILDER ──────────────────────────────────────────────────────────
  function _buildHTML(active, user) {
    var username = user ? _esc(user.username) : null;
    var unread   = _unreadCount();

    var mainLinks    = NAV_LINKS.filter(function (l) { return l.group === 'main'; });
    var profileLinks = NAV_LINKS.filter(function (l) { return l.group === 'profile'; });
    var moreLinks    = NAV_LINKS.filter(function (l) { return l.group === 'more'; });

    /* Desktop top bar links */
    var desktopLinks = mainLinks.map(function (l) {
      var isActive = active === l.key;
      return '<a href="' + l.href + '" class="an-link' + (isActive ? ' active' : '') + '">'
        + _esc(l.label)
        + '</a>';
    }).join('');

    /* Profile dropdown (desktop) — only when logged in, rendered in rightHtml below */
    function _ddItem(l) {
      var href = _hrefFor(l, user);
      if (!href) return '';
      var close = l.group === 'more' ? 'window.AppNav.closeMore()' : 'window.AppNav.closeDropdown()';
      return '<a class="an-dd-item" href="' + href + '" onclick="' + close + '">'
        + '<span class="an-dd-icon">' + _icon(l.icon) + '</span>' + _esc(l.label) + '</a>';
    }

    /* "More" dropdown (desktop) */
    var _moreActive = moreLinks.some(function (l) { return l.key === active; });
    desktopLinks += '<div class="an-more-wrap">'
      + '<button class="an-link an-more-btn' + (_moreActive ? ' active' : '') + '" id="appNavMoreBtn" onclick="window.AppNav.toggleMore(event)">'
      + 'More ' + _icon('caret', 11) + '</button>'
      + '<div class="an-dropdown an-more-dd" id="appNavMoreDropdown">'
      + moreLinks.map(_ddItem).join('')
      + '</div></div>';

    /* Right side: identity cluster + hamburger */
    var rightHtml = '';
    if (username) {
      var badgeDisplay = unread > 0 ? 'inline-flex' : 'none';
      var badgeText    = unread > 99 ? '99+' : String(unread);

      var profileDD = profileLinks.map(_ddItem).join('')
        + '<div class="an-dd-sep"></div>'
        + '<button class="an-dd-item an-dd-logout" onclick="window.AppNav.logout()"><span class="an-dd-icon">' + _icon('logout') + '</span>Log Out</button>';

      rightHtml +=
        '<a href="/dashboard" class="an-cta">' + _icon('plus', 14) + ' Create Pick</a>'

        + '<div class="an-identity">'

        /* Bell */
        + '<a href="/notifications" class="an-bell" title="Notifications">'
        + _icon('notifications')
        + '<span class="an-bell-badge an-notif-badge" style="display:' + badgeDisplay + '">' + badgeText + '</span>'
        + '</a>'

        /* User dropdown button */
        + '<div style="position:relative">'
        + '<button class="an-user-btn" id="appNavUserBtn" onclick="window.AppNav.toggleDropdown(event)">'
        + '@' + username
        + '<span class="an-user-caret">' + _icon('caret', 11) + '</span>'
        + '</button>'

        /* Dropdown panel */
        + '<div class="an-dropdown" id="appNavDropdown">'
        + profileDD
        + '</div>'
        + '</div>'

        + '</div>';
    }
    rightHtml += '<button class="an-ham" id="appNavHam" onclick="window.AppNav.open()">' + _icon('menu', 20) + '</button>';

    /* Slide nav links — MAIN, then PROFILE, then MORE */
    function _slideLink(l) {
      var href = _hrefFor(l, user);
      if (!href) return '';
      var isActive = active === l.key;
      return '<a href="' + href + '" class="an-snl' + (isActive ? ' active' : '') + '" onclick="window.AppNav.close()">'
        + '<span class="an-snl-icon">' + _icon(l.icon) + '</span>'
        + '<span class="an-snl-text">' + _esc(l.label) + '</span>'
        + '</a>';
    }

    var slideLinks = mainLinks.map(_slideLink).join('');
    if (username) {
      slideLinks += '<div class="an-snl-divider"></div>';
      slideLinks += '<div class="an-snl-section">' + GROUP_LABEL.profile + '</div>';
      slideLinks += profileLinks.map(_slideLink).join('');
    }
    slideLinks += '<div class="an-snl-divider"></div>';
    slideLinks += '<div class="an-snl-section">' + GROUP_LABEL.more + '</div>';
    slideLinks += moreLinks.map(_slideLink).join('');

    /* Slide footer */
    var footerHtml = username
      ? '<button class="an-slide-logout" onclick="window.AppNav.logout()">' + _icon('logout') + ' Log Out</button>'
      : '<a href="/login" class="an-slide-login">Sign In →</a>';

    var logoHref = username ? '/home' : '/';
    var logoHtml = '<a href="' + logoHref + '" class="an-logo">'
      + '<picture>'
      + '<source media="(max-width:768px)" srcset="/assets/logo/ledgr-logo.png">'
      + '<img src="/assets/logo/ledgr-logo.png" alt="LEDGR" style="height:34px;width:auto;display:block;" loading="eager">'
      + '</picture>'
      + '</a>';

    return '<nav id="appNav">'
      + logoHtml
      + '<div class="an-links">' + desktopLinks + '</div>'
      + '<div class="an-right">' + rightHtml + '</div>'
      + '</nav>'

      + '<div id="appSlideOverlay" onclick="window.AppNav.close()"></div>'

      + '<div id="appSlideNav">'
      + '<div class="an-slide-head">'
      + '<span class="an-slide-logo"><img src="/assets/logo/ledgr-icon.png" alt="LEDGR"><span class="an-slide-logo-text"><span class="logo-accent">L</span>EDGR</span></span>'
      + '<button class="an-slide-close" onclick="window.AppNav.close()">' + _icon('close', 18) + '</button>'
      + '</div>'
      + '<div class="an-slide-links">' + slideLinks + '</div>'
      + '<div class="an-slide-post"><a href="/dashboard" class="an-post-cta" onclick="window.AppNav.close()">' + _icon('plus', 14) + ' Create Pick</a></div>'
      + '<div class="an-slide-footer">' + footerHtml + '</div>'
      + '</div>';
  }

  // ── INIT ──────────────────────────────────────────────────────────────────
  function _init(opts) {
    if (document.getElementById('appNav')) return;

    // Apply saved identity on every nav init
    if (typeof LedgrIdentity !== 'undefined') {
      LedgrIdentity.applyAll();
    } else {
      // Fallback: apply theme directly if identity.js not loaded yet
      var savedTheme = localStorage.getItem('ledgr_profile_theme');
      if (savedTheme) document.documentElement.style.setProperty('--ac', savedTheme);
    }

    opts = opts || {};
    var active = opts.active || '';

    if (!document.getElementById('app-nav-css')) {
      var style = document.createElement('style');
      style.id  = 'app-nav-css';
      style.textContent = CSS;
      document.head.appendChild(style);
    }

    var user = _readUser();
    var html = _buildHTML(active, user);
    document.body.insertAdjacentHTML('afterbegin', html);

    /* Back-compat: sync any #userBadge element already in page HTML */
    if (user && user.username) {
      var legacy = document.getElementById('userBadge');
      if (legacy) legacy.textContent = '@' + user.username;
    }

    /* Close dropdowns on outside click */
    document.addEventListener('click', function (e) {
      var dd  = document.getElementById('appNavDropdown');
      var btn = document.getElementById('appNavUserBtn');
      if (dd && dd.classList.contains('open')) {
        if (!btn || !btn.contains(e.target)) {
          if (!dd.contains(e.target)) _closeDropdown();
        }
      }
      var mdd  = document.getElementById('appNavMoreDropdown');
      var mbtn = document.getElementById('appNavMoreBtn');
      if (mdd && mdd.classList.contains('open')) {
        if (!mbtn || !mbtn.contains(e.target)) {
          if (!mdd.contains(e.target)) _closeMore();
        }
      }
    });
  }

  // ── PUBLIC API ────────────────────────────────────────────────────────────
  window.AppNav = {
    init:           _init,
    open:           _open,
    close:          _close,
    logout:         _logout,
    goToProfile:    _goToProfile,
    setNotifBadge:  _setNotifBadge,
    toggleDropdown: _toggleDropdown,
    closeDropdown:  _closeDropdown,
    toggleMore:     _toggleMore,
    closeMore:      _closeMore
  };

}());
