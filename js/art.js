const i = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const ic = {
  play: i('<path d="M7 4.5v15l12.5-7.5z"/>'), check: i('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), x: i('<path d="M6 6l12 12M18 6L6 18"/>'), back: i('<path d="M9 5l7 7-7 7"/>'),
  sun: i('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>'),
  path: i('<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="18.5" r="2.5"/><path d="M15.5 5.5H8a3.2 3.2 0 000 6.5h8a3.2 3.2 0 010 6.5H8.5"/>'),
  book: i('<path d="M5 4.5A1.5 1.5 0 016.500 3H19v18H6.500A1.500 1.500 0 015 19.500zM5 17.500h14M9 7.500h6M9 11h6"/>'),
  users: i('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0113 0M16 4.800a3.500 3.500 0 010 6.400M18.500 14.500a6.500 6.500 0 013 5.500"/>'),
  user: i('<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0115 0"/>'), flag: i('<path d="M6 21V4M6 5c4-2.500 8 2.500 12 0v9c-4 2.500-8-2.500-12 0"/>'),
  fire: i('<path d="M12 3c.5 3.500 5.500 5.500 5.500 11a5.500 5.500 0 01-11 0c0-2 1-3.500 2-4.500.3 1.500 1 2.300 2 2.500C10 9 10.500 5.500 12 3z"/>'),
  gear: i('<circle cx="12" cy="12" r="3.200"/><path d="M12 2.800v3M12 18.200v3M2.800 12h3M18.200 12h3M5.500 5.500l2.100 2.100M16.400 16.400l2.100 2.100M18.500 5.500l-2.100 2.100M7.600 16.400l-2.100 2.100"/><circle cx="12" cy="12" r="6.300"/>'),
  bulb: i('<path d="M9 18h6M10 21h4M8.500 15A6 6 0 1115.500 15c-.6.5-.8 1-.8 1.800H9.300c0-.8-.2-1.300-.8-1.800z"/>'), mic: i('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3"/>'),
  share: i('<path d="M12 15V4M8 7.500L12 3.500l4 4M5 12v7.500h14V12"/>'),
};
// טוריטו, הקמע של האתר
export const torito = (m = 'hi') => `<svg class="bull" viewBox="0 0 200 200" aria-hidden="true">
<path d="M38 200c0-40 26-58 62-58s62 18 62 58z" fill="#7b4429"/><path d="M62 150c22 18 54 18 76 0l8 14c-14 14-30 18-46 18s-32-4-46-18z" fill="#e23b4e"/><path d="M96 176l-14 22 20-6 16 8-10-24z" fill="#c42b3e"/><g fill="#fff"><circle cx="76" cy="166" r="3"/><circle cx="92" cy="172" r="3"/><circle cx="110" cy="172" r="3"/><circle cx="126" cy="165" r="3"/></g>
<path d="M52 62C28 62 16 44 20 22c10 16 24 20 42 24zM148 62c24 0 36-18 32-40-10 16-24 20-42 24z" fill="#fff1d6"/><path d="M20 22c1 8 5 13 10 17l-7 9c-4-8-5-17-3-26zM180 22c-1 8-5 13-10 17l7 9c4-8 5-17 3-26z" fill="#3b2a26"/>
<path d="M46 76C26 66 12 74 10 86c14 10 28 8 40 2zM154 76c20-10 34-2 36 10-14 10-28 8-40 2z" fill="#7b4429"/><path d="M42 80c-12-4-20-1-24 5 9 4 18 3 26-1zM158 80c12-4 20-1 24 5-9 4-18 3-26-1z" fill="#f0a58c"/>
<path d="M100 34c36 0 54 22 54 54 0 36-20 66-54 66S46 124 46 88c0-32 18-54 54-54z" fill="#8f5233"/><path d="M78 42c4-16 14-20 22-20s20 4 24 20c-8-4-12-4-16 4-4-6-10-6-14 0-4-8-8-8-16-4z" fill="#4a2a1c"/>
${m === 'joy' ? '<path d="M66 88c4-10 16-10 20 0M114 88c4-10 16-10 20 0" fill="none" stroke="#2a1812" stroke-width="6" stroke-linecap="round"/>' : `<g><ellipse cx="77" cy="85" rx="11" ry="13" fill="#fff"/><ellipse cx="123" cy="85" rx="11" ry="13" fill="#fff"/><circle cx="${m === 'hm' ? 80 : 79}" cy="${m === 'hm' ? 80 : 87}" r="7" fill="#2a1812"/><circle cx="${m === 'hm' ? 126 : 121}" cy="${m === 'hm' ? 80 : 87}" r="7" fill="#2a1812"/><circle cx="82" cy="83" r="2.500" fill="#fff"/><circle cx="124" cy="83" r="2.500" fill="#fff"/></g>`}
<path d="M64 68c6-5 14-6 20-3M136 68c-6-5-14-6-20-3" fill="none" stroke="#4a2a1c" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="100" cy="124" rx="39" ry="28" fill="#f7d3b5"/><ellipse cx="85" cy="116" rx="5" ry="6.500" fill="#7b4429"/><ellipse cx="115" cy="116" rx="5" ry="6.500" fill="#7b4429"/><path d="M90 122c0 14 20 14 20 0" fill="none" stroke="#ffc13d" stroke-width="4.500" stroke-linecap="round"/>
${m === 'hm' ? '<path d="M88 143c8-4 16-4 24 0" fill="none" stroke="#7b4429" stroke-width="4" stroke-linecap="round"/>' : '<path d="M80 137c10 11 30 11 40 0" fill="none" stroke="#7b4429" stroke-width="4" stroke-linecap="round"/>'}
<circle cx="60" cy="108" r="8" fill="#e8795f" opacity=".5"/><circle cx="140" cy="108" r="8" fill="#e8795f" opacity=".5"/></svg>`;
export const tiles = `<svg class="tiles" aria-hidden="true"><defs><pattern id="az" width="84" height="84" patternUnits="userSpaceOnUse"><g fill="none" stroke="#fff" stroke-width="3"><path d="M42 6c10 14 10 22 0 36-10-14-10-22 0-36zM42 42c10 14 10 22 0 36-10-14-10-22 0-36zM6 42c14-10 22-10 36 0-14 10-22 10-36 0zM42 42c14-10 22-10 36 0-14 10-22 10-36 0z"/><path d="M0 22A22 22 0 0022 0M62 0a22 22 0 0022 22M84 62a22 22 0 00-22 22M22 84A22 22 0 000 62"/></g><circle cx="42" cy="42" r="5" fill="#fff"/><circle cx="0" cy="0" r="8" fill="#fff"/><circle cx="84" cy="0" r="8" fill="#fff"/><circle cx="0" cy="84" r="8" fill="#fff"/><circle cx="84" cy="84" r="8" fill="#fff"/></pattern></defs><rect width="100%" height="100%" fill="url(#az)"/></svg>`;
