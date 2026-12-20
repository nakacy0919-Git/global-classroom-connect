// Language choices represent widely used or official languages, not every language
// spoken in a country. Country count follows GCC's existing country-master.json.
const groups = {
ja:'JP', zh:'CN SG', 'zh-Hant':'TW', ko:'KR KP', hi:'IN FJ', bn:'BD IN', ur:'PK', ne:'NP', 
id:'ID', ms:'MY BN SG', vi:'VN', th:'TH', fil:'PH', my:'MM', km:'KH', lo:'LA',
si:'LK', ta:'LK IN SG', fa:'IR AF', ps:'AF', ar:'DZ BH KM TD DJ EG IQ JO KW LB LY MR MA OM PS QA SA SO SD SY TN AE YE',
he:'IL', tr:'TR CY', az:'AZ', hy:'AM', ka:'GE', kk:'KZ', ky:'KG', tg:'TJ', tk:'TM', uz:'UZ', mn:'MN',
ru:'RU BY KZ KG', uk:'UA', be:'BY', el:'GR CY', sq:'AL XK', mk:'MK', sr:'RS ME BA XK', hr:'HR BA ME', sl:'SI',
bg:'BG', ro:'RO MD', hu:'HU', cs:'CZ', sk:'SK', pl:'PL', lt:'LT', lv:'LV', et:'EE',
fi:'FI', sv:'SE FI', da:'DK', no:'NO', is:'IS', de:'DE AT CH LI LU BE', nl:'NL BE SR',
fr:'FR BE CH LU MC CA BJ BF BI CM CF TD KM CG CD DJ GQ GA GN HT CI MG ML MU NE RW SN SC TG VU', 
it:'IT CH SM VA', es:'ES AR BO CL CO CR CU DO EC SV GQ GT HN MX NI PA PY PE UY VE', ca:'AD ES',
pt:'PT AO BR CV GW MZ ST TL', ga:'IE', lb:'LU', mt:'MT', ht:'HT', am:'ET', so:'SO DJ', sw:'KE TZ UG CD', rw:'RW', mg:'MG', af:'ZA NA', sm:'WS', to:'TO',
en:'AG AU BS BB BZ BW CM CA DM SZ FJ GM GH GD GY IE IN JM KE KI LS LR MW MT MH FM NA NR NZ NG PK PW PG PH RW KN LC VC WS SC SL SG SB ZA SS TZ TO TT TV UG GB US VU ZM ZW'
};
export const likelyLanguages = Object.fromEntries(Object.entries(groups).flatMap(([lang,codes])=>codes.split(' ').map(code=>[code,lang])).map(([code])=>[code, Object.entries(groups).filter(([,codes])=>codes.split(' ').includes(code)).map(([lang])=>lang)]));
export const extra = {BT:['en'],MV:['en'],ER:['ar'],TL:['pt'],BI:['fr'],KM:['ar','fr'],VN:['vi']};
Object.assign(likelyLanguages,extra);
export function languagesFor(code){return likelyLanguages[code] || ['en'];}
