/* LEDGR — shared line-icon set.
   Single stroke style (2px, round caps/joins), 24x24 viewBox, currentColor.
   Usage: Icon('fire') or Icon('fire', {size:20, class:'my-class'}) → inline <svg> string. */
(function () {
  'use strict';

  var PATHS = {
    zap:          '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    lock:         '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    'trending-up':'<polyline points="3 17 9 11 13 15 21 6"/><polyline points="14 6 21 6 21 13"/>',
    'trending-down':'<polyline points="3 7 9 13 13 9 21 18"/><polyline points="21 11 21 18 14 18"/>',
    check:        '<polyline points="20 6 9 17 4 12"/>',
    x:            '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    fire:         '<path d="M12 22c4.4 0 7-2.7 7-6.6 0-3-2-5-3.3-6.6.2 1.8-.5 3-1.7 3.3C14.8 9 14 6 11.5 4c.3 2-.6 4-2 5.5C8 11 7 13 7 15.2 7 19.2 9.4 22 12 22Z"/>',
    trophy:       '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 5H5a2 2 0 0 0 2 4"/><path d="M16 5h3a2 2 0 0 1-2 4"/><path d="M12 13v4"/><path d="M9 21h6"/><path d="M10 17h4v4h-4z"/>',
    bell:         '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    'bar-chart':  '<line x1="5" y1="20" x2="5" y2="13"/><line x1="12" y1="20" x2="12" y2="8"/><line x1="19" y1="20" x2="19" y2="4"/>',
    crown:        '<path d="m4 17 2-9 4.5 5L12 6l1.5 7 4.5-5 2 9Z"/><path d="M4 20h16"/>',
    diamond:      '<path d="M8 3h8l4 6-10 12L2 9Z"/><path d="M2 9h20"/><path d="M9 3 7 9l5 12 5-12-2-6"/>',
    target:       '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    rocket:       '<path d="M5 19s1.5-2.5 1-5c3-3 8-9 11-8 1 3-5 8-8 11-2.5-.5-4 1-4 2Z"/><path d="m9 15-3 3"/><path d="M15 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/>',
    soccer:       '<circle cx="12" cy="12" r="9"/><path d="M12 7.5 8.3 10l1.4 4.3h4.6L15.7 10Z"/><path d="M12 7.5V5M8.3 10 5.5 8.3M9.7 14.3 7.5 18M14.3 14.3l2.2 3.7M15.7 10l2.8-1.7"/>',
    basketball:   '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18"/><path d="M5.5 5.5c3 3 3 10 0 13M18.5 5.5c-3 3-3 10 0 13"/>',
    tennis:       '<circle cx="12" cy="12" r="9"/><path d="M4 7.5c3.5 2 3.5 7.5 0 9.5M20 7.5c-3.5 2-3.5 7.5 0 9.5"/>',
    football:     '<ellipse cx="12" cy="12" rx="6" ry="9"/><path d="M12 5v14M9 9h6M9 12h6M9 15h6"/>',
    baseball:     '<circle cx="12" cy="12" r="9"/><path d="M6 6c3 2 3 10 0 12M18 6c-3 2-3 10 0 12"/>',
    boxing:       '<path d="M6 12V8a3 3 0 0 1 6 0v1a3 3 0 0 1 6 0v3c0 3.5-2 7-6 7h-1c-3 0-5-2-5-5"/><path d="M6 12a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2"/>',
    whistle:      '<circle cx="9" cy="15" r="5"/><path d="M14 13h5a2 2 0 0 0 2-2V9h-4"/><path d="M12 11l2-3"/>',
    users:        '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    clock:        '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    'dollar-sign':'<line x1="12" y1="2" x2="12" y2="22"/><path d="M17 5.5A4 4 0 0 0 13 3h-2a4 4 0 0 0 0 8h2a4 4 0 0 1 0 8h-2a4 4 0 0 1-4-2.5"/>',
    hockey:       '<path d="M3 20c4-10 6-14 11-16"/><path d="M14 4h5v3.5"/><circle cx="18" cy="17" r="3"/>',
    cricket:      '<path d="M5 19 17 7"/><path d="M14 4l6 6-2 2-6-6z"/><circle cx="6.5" cy="17.5" r="2.5"/>',
    rugby:        '<ellipse cx="12" cy="12" rx="9" ry="6" transform="rotate(-35 12 12)"/><path d="M8 13l3-3M13 10l3-3M7.5 15.5l2-2M15 8.5l2-2"/>',
    golf:         '<path d="M6 20V8l11-3v9L6 11"/><circle cx="18" cy="18" r="2"/>',
  };

  function Icon(name, opts) {
    opts = opts || {};
    var size = opts.size || 16;
    var cls = opts.class ? ' ' + opts.class : '';
    var body = PATHS[name];
    if (!body) return '';
    return '<svg class="icon-svg' + cls + '" width="' + size + '" height="' + size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px">' + body + '</svg>';
  }

  window.Icon = Icon;
})();
