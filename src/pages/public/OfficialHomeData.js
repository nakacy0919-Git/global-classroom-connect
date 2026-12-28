import {consentedEducators} from './OfficialConsentedEducators.js';
// Archived, locally hosted copies of media from the former official Global Classroom site.
// No private teacher-directory or student-registration data is read by this page.
const wix = (id) => '/gc-archive/media/064e38_' + id.replace(/\.[^.]+$/, '.webp');
export const instagram = 'https://www.instagram.com/global_classroom_official/';
export const youtube = 'https://www.youtube.com/@AnimationEnglish7';
export const facebook = 'https://www.facebook.com/groups/onlineglobalclassroom';
export const media = {
  logo: wix('0d9ab7d54c584ebd8f6ed63af0c000af~mv2.png'),
  classroom: wix('b3b0431e6a784e30be96011899e1fd64~mv2.png'),
  session: wix('ed63f823b88d46b7bceb2fbdb35e0ff2~mv2.png'),
  sriLanka: wix('4dd4d6a84da1450f9bc315f94f48a545~mv2.png'),
  poster: wix('f7ff03af5ecc407ba47d7350d7c7ad7e~mv2.png'),
  award: wix('1f8053f881c94aec82ccd9c353ffb421~mv2.png'),
  instagramIcon: '/gc-archive/media/11062b_9b5a3b3607694630a7253c5fc4ff6476~mv2.webp',
  facebookIcon: '/gc-archive/media/e316f544f9094143b9eac01f1f19e697.webp',
};
const person = (name, country, role, photo, bio = '', link = '') => ({
  name, country, role, image: wix(photo), bio, link
});
export const founders = [
  person('Kohei Nakashima','JP','founder','9f8d41e7ba6a495ba987c6afdc7efa82~mv2.jpg','EFL teacher · M.Ed. · Microsoft Innovative Educator Expert. Building an inclusive platform where educators and students share cultures, develop mutual understanding and make lasting friendships.','https://sites.google.com/view/koheinakashima/bio'),
  person('Fajarudin Akbar','ID','cofounder','284e100fb44b45ba8cfddb98828ce718~mv2.jpg','Academic and Business English teacher and educational technology practitioner. Advocates for open educational resources and meaningful use of technology.'),
  person('Ming-Yao Hsiung','TW','cofounder','7697bac0c2b64fd4ab6655018a29dfa0~mv2.png','Microsoft Innovative Educator Expert, Google Certified Educator and Wakelet community leader. Believes students can learn not just about the world, but from the world.','https://linktr.ee/ms.winniebear_englishbakery'),
  person('Alesa Durgaryan','AM','cofounder','160d6aef988d4f109504405342c7e971~mv2.png','Ph.D. · ESL/EFL/ESP teacher trainer at Khachatur Abovian Armenian State Pedagogical University. Champions cultural exchange and students sharing their perspectives.'),
  person('Taruna Kapoor','IN','cofounder','04f9156903f543f6886302b2bafcbd0d~mv2.png','Microsoft Innovative Educator Expert. Believes education grows from experiences, cultures and people beyond textbooks.'),
  person('Ninok Eyiz Sumianingrum','ID','cofounder','ae6702efb6ff4db1807b108bed1c0c17~mv2.png','Computer science teacher · Master of Education · MIEE. Promotes cultural friendships and connections between global citizens.'),
];
export const members = [
  person('Claire Wu','TW','facilitator','bef0e9f227844e22b50450f263ad1244~mv2.png'),
  person('Fur Yu','TW','facilitator','1ac6a276e4ca4ec99798a72f698a2974~mv2.png'),
  person('Kiki Xynta','GR','facilitator','5a59052f9312471592f01f05c2fe8162~mv2.png'),
  person('Eko Nurcahyaningsih','ID','facilitator','ca0f053759f144d9bf594b5a78be8926~mv2.png'),
  person('Zaila Tallada Armada','PH','facilitator','d22c2246c893461598995cab0fceb420~mv2.png'),
  person('Uri Fah','ID','facilitator','c16a800bd16d4379b725c88fbb92b2bb~mv2.png'),
  person('Khaled Mahmound','EG','facilitator','4dcb61da4df94967bb1114b216167b2c~mv2.png'),
  person('Nirmaladevi Kandasamy','MY','facilitator','1bd3ee3b989e4c38a8e53e6fd76dfa41~mv2.png'),
  person('Thiri Wai','MM','facilitator','ad3ce133b67a485fac8701cbfbb4fc59~mv2.png'),
  person('Sujeet Karki','NP','facilitator','d08ee983b7584757ac7082099247e577~mv2.png'),
  person('Anuradha Gupta','IN','facilitator','1e259e29e0864e6fabffe00b68e1facc~mv2.png'),
  person('Larisa Tarasevich','RU','facilitator','0f20a607fd714324aecfe6ccb271a15e~mv2.png'),
  person('Tiffany Pan','TW','facilitator','daf34217c0184f149f7f787e1e35dd8d~mv2.png'),
  person('Noemi Parra Alarcon','MX','facilitator','4788d78297fc40e291d1590491f61a58~mv2.png'),
  person('Bryant Atencia','PH','facilitator','caf00766ca1140b1ab1050cfc8a9f7aa~mv2.png'),
  person('Zinzinthin','MM','facilitator','3aaa59fa129a4e21a591f7631ebf0cba~mv2.png'),
  person('Takeshi Sugimoto','JP','facilitator','e23ad308ada44a55b06723fceb56d275~mv2.png'),
  person('Laiza Tallada Armada','PH','facilitator','a2376e50ed19453d92161c8e292400d1~mv2.png'),
  person('Champika Dayani','LK','facilitator','97a628b0cbda4c05aefe0fe5ff5ad018~mv2.png'),
  person('Judy Wu','TW','facilitator','8daa98a591b34d70a2999426c73ac4f5~mv2.png'),
  person('Manouri Wijekoon','LK','facilitator','31ed79453ddf441abd83e7dca1eb6db3~mv2.png'),
  person('Yoko Fujisawa','JP','facilitator','bce54db59d4e406c8f84c9dcacc16bbf~mv2.jpeg'),
  person('Hien Thu Nguyen','VN','facilitator','db4a96cceb7a45008e5868263b711faa~mv2.png'),
  person('Laura Stanciu','RO','facilitator','3c63acc98a9240449dd4bca5de34e893~mv2.png'),
  ...consentedEducators,
];
// Summary keys are localized. The full original stories are stored in OfficialLegacyContent.js.
export const students = [
  {name:'Chiharu Nanba', country:'JP', school:'Waseda University', photo:wix('41dce3e32c1148feb5c7580bc349e0ab~mv2.png'), summary:'voice1'},
  {name:'Nayuta Goka', country:'JP', school:'The University of Nagano', photo:wix('2098340837db40c683184bcf77101154~mv2.png'), summary:'voice2'},
  {name:'Anna Tanaka', country:'JP', school:'Nagoya University', photo:wix('08ac0d3a6500414d909fb2596352c9df~mv2.jpg'), summary:'voice3'},
  {name:'JJ Kuo', country:'TW', school:'Taiwan', photo:wix('5cc1ba8b2b3d47758f5f4ac351674bb1~mv2.png'), summary:'voice4'},
  {name:'Kihiro Takahashi', country:'CA', school:'Langara College, Canada', photo:wix('1d67438120d34212925a3c4e88191b72~mv2.jpg'), summary:'voice5'},
  {name:'Kayla', country:'TW', school:'Taiwan', photo:wix('3c028ef575e74439a793df545a451b6b~mv2.png'), summary:'voice6'},
];
// IDs and source titles match the YouTube players embedded in the original home, About and Voice pages.
export const videos = [
  {id:'bVsSoVB6JAg', title:'Vol. 129 — Global Classroom Reflection', category:'sessions', volume:129},
  {id:'JOo6GOsGypE', title:'Vol. 86 — Inequality in the World', category:'sessions', volume:86},
  {id:'4L67n5scgjE', title:'Vol. 74 — Exotic Food in Your Country', category:'sessions', volume:74,year:2022},
  {id:'F-zAMpAqjx4',title:'Vol. 133 — Outstanding Speaker Award',category:'awards',volume:133},
  {id:'dyhLKGGcHvA',title:'Vol. 132 — Outstanding Speaker Award',category:'awards',volume:132},
  {id:'dElazQhYrc8',title:'Global Classroom featured by Philippines Media',category:'media'},
  {id:'X08PoemTwc4',title:'Global Classroom introduction',category:'media',year:2022},
  {id:'P66eITZU8KI',title:'April 17 session — short version',category:'sessions'},
  {id:'X_nKXiDmlVA',title:'March 27 session — short version',category:'sessions'},
  {id:'zkF-vPmElEw',title:'March 13 session — short version',category:'sessions'},
  {id:'FhnPEUqcx-M',title:'February 6 session — short version',category:'sessions'},
];
// Individual Instagram reel IDs must be verified before adding. No scraped/fabricated feed.
export const instagramReels = [];
