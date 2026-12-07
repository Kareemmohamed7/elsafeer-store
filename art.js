function art(kind, c1, c2, c3) {
  const c = c1, d = c2 || c1, l = c3 || '#FFFFFF';
  const head = (inner) => `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
  if (kind === 'bottle') return head(`
    <rect x="47" y="8" width="26" height="15" rx="5" fill="${d}"/>
    <rect x="53" y="21" width="14" height="12" fill="${d}" opacity=".75"/>
    <rect x="30" y="32" width="60" height="112" rx="16" fill="${c}"/>
    <rect x="30" y="60" width="60" height="46" fill="${l}" opacity=".92"/>
    <rect x="40" y="70" width="40" height="7" rx="3.5" fill="${c}" opacity=".5"/>
    <rect x="40" y="83" width="26" height="5" rx="2.5" fill="${c}" opacity=".3"/>
    <circle cx="70" cy="97" r="5" fill="${d}" opacity=".35"/>`);
  if (kind === 'spray') return head(`
    <rect x="46" y="6" width="30" height="10" rx="4" fill="${d}"/>
    <path d="M46 16h18v10h-8v6h-10z" fill="${d}" opacity=".8"/>
    <rect x="34" y="30" width="52" height="114" rx="14" fill="${c}"/>
    <rect x="34" y="62" width="52" height="44" fill="${l}" opacity=".9"/>
    <rect x="44" y="72" width="32" height="6" rx="3" fill="${c}" opacity=".45"/>
    <rect x="44" y="84" width="20" height="5" rx="2.5" fill="${c}" opacity=".3"/>`);
  if (kind === 'jar') return head(`
    <rect x="26" y="16" width="68" height="18" rx="7" fill="${d}"/>
    <rect x="30" y="34" width="60" height="106" rx="12" fill="${c}"/>
    <rect x="38" y="56" width="44" height="52" rx="6" fill="${l}" opacity=".9"/>
    <rect x="46" y="70" width="28" height="6" rx="3" fill="${c}" opacity=".45"/>
    <rect x="46" y="82" width="18" height="5" rx="2.5" fill="${c}" opacity=".3"/>`);
  if (kind === 'roll') return head(`
    <rect x="28" y="26" width="64" height="104" rx="16" fill="${c}"/>
    <ellipse cx="60" cy="30" rx="32" ry="12" fill="${l}" opacity=".95"/>
    <ellipse cx="60" cy="30" rx="12" ry="5" fill="${c}" opacity=".35"/>
    <rect x="42" y="58" width="36" height="40" rx="5" fill="${l}" opacity=".85"/>
    <rect x="49" y="70" width="22" height="5" rx="2.5" fill="${c}" opacity=".4"/>`);
  if (kind === 'tube') return head(`
    <rect x="46" y="6" width="28" height="14" rx="6" fill="${d}"/>
    <path d="M38 24h44l-4 104a10 10 0 0 1-10 9H52a10 10 0 0 1-10-9z" fill="${c}"/>
    <rect x="42" y="58" width="36" height="42" rx="5" fill="${l}" opacity=".9"/>
    <rect x="49" y="70" width="22" height="5" rx="2.5" fill="${c}" opacity=".45"/>`);
  if (kind === 'tissue') return head(`
    <rect x="18" y="44" width="84" height="76" rx="14" fill="${c}"/>
    <rect x="34" y="30" width="52" height="20" rx="8" fill="${l}" opacity=".9"/>
    <rect x="30" y="74" width="60" height="30" rx="8" fill="${l}" opacity=".75"/>
    <rect x="40" y="84" width="40" height="6" rx="3" fill="${c}" opacity=".35"/>`);
  return head(`<rect x="24" y="30" width="72" height="110" rx="16" fill="${c}"/>`);
}


const logoMark = (size = 42, dark = false) => `<svg width="${size}" height="${size}" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
  <rect width="48" height="48" rx="13" fill="${dark ? '#162B47' : '#1F3A5F'}"/>
  <path d="M24 11c5.4 5.6 9 10 9 14.4A9 9 0 0 1 15 25.4C15 21 18.6 16.6 24 11z" fill="#FAF7F2"/>
  <path d="M24 33.5c-4.2 0-7.2-2-8.4-5.2 3.6.5 6 2.4 8.4 5.2 2.4-2.8 4.8-4.7 8.4-5.2-1.2 3.2-4.2 5.2-8.4 5.2z" fill="#B8893A"/>
</svg>`;


window.SFART={art,logoMark};
