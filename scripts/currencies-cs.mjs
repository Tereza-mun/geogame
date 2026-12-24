// Czech currency names, keyed by ISO 3166-1 alpha-2 country code.
// Edit here and run `npm run data` to update the game.
//
// The quiz shows the currency itself, without the country name, so the options
// do not give the answer away. Shared names such as dolar or koruna are one answer.
// Where a country uses more than one currency, this is the main one the quiz asks for.
// Bulgaria uses the euro from 1 January 2026. Zimbabwe's local currency is the ZiG.
//
// Only the countries in currencyQuiz are asked in the currency quiz and collection.
// The others stay in the file so a later change can add them back.
export const currencies = {
  AD: 'euro', AE: 'dirham', AF: 'afghání', AG: 'dolar',
  AL: 'lek', AM: 'dram', AO: 'kwanza', AR: 'peso',
  AT: 'euro', AU: 'dolar', AZ: 'manat', BA: 'marka',
  BB: 'dolar', BD: 'taka', BE: 'euro', BF: 'frank',
  BG: 'euro', BH: 'dinár', BI: 'frank', BJ: 'frank',
  BN: 'dolar', BO: 'boliviano', BR: 'real', BS: 'dolar',
  BT: 'ngultrum', BW: 'pula', BY: 'rubl', BZ: 'dolar',
  CA: 'dolar', CD: 'frank', CF: 'frank', CG: 'frank',
  CH: 'frank', CI: 'frank', CL: 'peso', CM: 'frank',
  CN: 'jüan', CO: 'peso', CR: 'colón', CU: 'peso',
  CV: 'escudo', CY: 'euro', CZ: 'koruna', DE: 'euro',
  DJ: 'frank', DK: 'koruna', DM: 'dolar', DO: 'peso',
  DZ: 'dinár', EC: 'dolar', EE: 'euro', EG: 'libra',
  ER: 'nakfa', ES: 'euro', ET: 'birr', FI: 'euro',
  FJ: 'dolar', FM: 'dolar', FR: 'euro', GA: 'frank',
  GB: 'libra', GD: 'dolar', GE: 'lari', GH: 'cedi',
  GM: 'dalasi', GN: 'frank', GQ: 'frank', GR: 'euro',
  GT: 'quetzal', GW: 'frank', GY: 'dolar', HN: 'lempira',
  HR: 'euro', HT: 'gourde', HU: 'forint', ID: 'rupie',
  IE: 'euro', IL: 'šekel', IN: 'rupie', IQ: 'dinár',
  IR: 'riál', IS: 'koruna', IT: 'euro', JM: 'dolar',
  JO: 'dinár', JP: 'jen', KE: 'šilink', KG: 'som',
  KH: 'riel', KI: 'dolar', KM: 'frank', KN: 'dolar',
  KP: 'won', KR: 'won', KW: 'dinár', KZ: 'tenge',
  LA: 'kip', LB: 'libra', LC: 'dolar', LI: 'frank',
  LK: 'rupie', LR: 'dolar', LS: 'loti', LT: 'euro',
  LU: 'euro', LV: 'euro', LY: 'dinár', MA: 'dirham',
  MC: 'euro', MD: 'leu', ME: 'euro', MG: 'ariary',
  MH: 'dolar', MK: 'denár', ML: 'frank', MM: 'kyat',
  MN: 'tugrik', MR: 'ouguiya', MT: 'euro', MU: 'rupie',
  MV: 'rupie', MW: 'kwacha', MX: 'peso', MY: 'ringgit',
  MZ: 'metical', NA: 'dolar', NE: 'frank', NG: 'naira',
  NI: 'córdoba', NL: 'euro', NO: 'koruna', NP: 'rupie',
  NR: 'dolar', NZ: 'dolar', OM: 'riál', PA: 'balboa',
  PE: 'sol', PG: 'kina', PH: 'peso', PK: 'rupie',
  PL: 'zlotý', PS: 'šekel', PT: 'euro', PW: 'dolar',
  PY: 'guaraní', QA: 'riál', RO: 'leu', RS: 'dinár',
  RU: 'rubl', RW: 'frank', SA: 'riál', SB: 'dolar',
  SC: 'rupie', SD: 'libra', SE: 'koruna', SG: 'dolar',
  SI: 'euro', SK: 'euro', SL: 'leone', SM: 'euro',
  SN: 'frank', SO: 'šilink', SR: 'dolar', SS: 'libra',
  ST: 'dobra', SV: 'dolar', SY: 'libra', SZ: 'lilangeni',
  TD: 'frank', TG: 'frank', TH: 'baht', TJ: 'somoni',
  TL: 'dolar', TM: 'manat', TN: 'dinár', TO: 'paanga',
  TR: 'lira', TT: 'dolar', TV: 'dolar', TW: 'dolar',
  TZ: 'šilink', UA: 'hřivna', UG: 'šilink', US: 'dolar',
  UY: 'peso', UZ: 'sum', VA: 'euro', VC: 'dolar',
  VE: 'bolívar', VN: 'dong', VU: 'vatu', WS: 'tala',
  XK: 'euro', YE: 'riál', ZA: 'rand', ZM: 'kwacha',
  ZW: 'ZiG',
}

/** Countries whose currency the quiz asks. The rest are left out as too little known. */
export const currencyQuiz = new Set([
  // Europe
  'AL', 'AD', 'BE', 'BY', 'BA', 'BG', 'ME', 'CZ', 'DK', 'EE', 'FI', 'FR', 'HR', 'IE', 'IS', 'IT',
  'XK', 'CY', 'LI', 'LT', 'LV', 'LU', 'HU', 'MT', 'MD', 'MC', 'DE', 'NL', 'NO', 'PL', 'PT', 'AT',
  'RO', 'RU', 'GR', 'SM', 'MK', 'SK', 'SI', 'GB', 'RS', 'ES', 'SE', 'CH', 'UA', 'VA',
  // Americas
  'US', 'CA', 'MX', 'CU', 'DO', 'JM', 'BR', 'AR', 'CL', 'CO', 'PE', 'VE',
  // Asia
  'CN', 'JP', 'KR', 'KP', 'IN', 'ID', 'TH', 'VN', 'MY', 'PH', 'SG', 'TW', 'TR', 'IL', 'AE', 'SA',
  'IR', 'IQ', 'PK', 'KZ', 'MV', 'LK', 'QA', 'JO',
  // Africa
  'EG', 'MA', 'ZA', 'TN', 'DZ', 'LY', 'KE', 'TZ', 'NG', 'MU', 'SC',
  // Oceania
  'AU', 'NZ',
])
