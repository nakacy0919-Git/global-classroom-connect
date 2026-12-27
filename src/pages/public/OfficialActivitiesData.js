// Original posters supplied by the Global Classroom founder; reflections below are illustrations, not student quotes.
const root='/gc-archive/activities/';
export const asset=name=>root+name+'.webp';
const entry=(vol,date,cat,en,ja,questions,questionsJa,reflect,reflectJa)=>({vol,date,cat,en,ja,questions,questionsJa,reflect,reflectJa,image:asset('vol-'+vol)});
export const activities=[
 entry(150,'2026-12-26','milestone','Goodbye 2026. Hello 2027.','さようなら2026年、こんにちは2027年', ['What made you happiest in 2026?','Who would you like to thank?','What are your hopes for 2027?'],['2026年に一番うれしかったことは？','誰に感謝を伝えたいですか？','2027年にどんな希望を持っていますか？'],'Possible reflections include celebrating a new friendship, thanking supportive family or teachers, and setting a goal to speak English with more confidence.','新しい友達ができた喜び、支えてくれた家族や先生への感謝、自信を持って英語を話すという目標などが考えられます。'),
 entry(149,'2026-10-10','mate','Online Mate — Making New Friends Event','オンラインメイト：新しい友達を作ろう',[],[],'A conversation might begin with a shared hobby, lead to a cultural discovery, and end with a promise to keep in touch.','共通の趣味から会話が始まり、お互いの文化を知り、また話したいという気持ちにつながることが考えられます。'),
 entry(148,'2026-10-03','culture','Our World, Our Fall','世界の秋・季節と文化', ['What do you like most about autumn in your country?','What seasonal foods do you enjoy?','What festivals or events does your country have in this season?'],['あなたの国の秋で一番好きなことは？','どんな季節の食べ物を楽しみますか？','この季節にどんな祭りや行事がありますか？'],'Students could compare harvest festivals, favorite dishes and seasonal weather, discovering that seasons are experienced differently around the world.','収穫祭や季節の食べ物、気候を比べることで、世界では季節の感じ方が異なると気づくことが考えられます。'),
 entry(146,'2026-07-25','friendship','Friendship Beyond Borders','国境を越える友情',['How do you usually make a new friend?','What makes someone a good friend?','If your best friend lived in another country, what would you do together?'],['普段どうやって新しい友達を作りますか？','良い友達とはどんな人ですか？','親友が別の国に住んでいたら一緒に何をしたいですか？'],'Possible ideas are listening without judgment, enjoying online games together, and sharing everyday experiences even when far apart.','相手の話を受け止めること、オンラインゲームを一緒に楽しむこと、離れていても日常を共有することなどが考えられます。'),
 entry(145,'2026-07-11','global','Youth Voices — Changing Our World','若者の声で世界を変える',['What is one thing adults just don’t understand about being a kid or a teenager today?','If you could magically make one new law for the entire world, what would it be and why?','What is something you really love about your generation?'],['今の子どもや10代について大人が理解していないことは？','世界共通の法律を1つ作れるなら何を作り、なぜですか？','自分たちの世代のどんなところが好きですか？'],'Ideas might include better mental-health support, equal access to education, and celebrating young people’s creativity and digital connections.','心の健康への支援、教育の機会の平等、若者の創造性やデジタルでのつながりなどの意見が考えられます。'),
 entry(144,'2026-02-28','guest','Beyond Borders — My Nepal Journey','国境を越えて：ネパールへの旅',[],[],'A possible takeaway is that community development starts with listening to local people and that picture books can help connect children and cultures.','地域の人々の声を聴くことから国際協力が始まり、絵本が子どもたちと文化をつなぐことへの気づきが考えられます。'),
 entry(143,'2026-02-14','culture','Valentine’s Day Traditions Around the World','世界のバレンタイン文化',['What do people usually do on February 14th in your country?','Is there a special tradition or “secret” custom where you live?','Besides giving gifts, how do people show they care for each other?'],['あなたの国では2月14日に何をしますか？','特別な伝統や習慣はありますか？','贈り物以外で思いやりをどう伝えますか？'],'Students might compare chocolates and cards, family celebrations, and acts of kindness and discover that care can take many forms.','チョコレートやカード、家族とのお祝い、親切な行動などを比べ、思いやりには様々な形があると気づくことが考えられます。'),
 entry(142,'2026-01-31','global','AI & Students: A New Way to Learn?','AIと生徒：新しい学び方？',['Have you used AI to help with studying or work?','Imagine a teacher says, “No AI allowed!” for an assignment. Do you think students will still use it anyway?','Do you think using AI makes students smarter or lazier?'],['勉強や作業にAIを使ったことはありますか？','課題でAI禁止と言われても使う生徒はいると思いますか？','AIは生徒を賢くする、それとも怠けさせると思いますか？'],'A possible discussion contrasts AI as a tool for explanations and feedback with the importance of independent thinking and checking information.','AIを説明やフィードバックの道具にすることと、自分で考え情報を確認する大切さを比較する議論が考えられます。'),
 entry(141,'2026-01-17','global','A World Issue I Care About Most','私が最も関心を持つ世界の課題',['What world issue are you most interested in? And why?','Do you see this issue in your country or daily life?','What do you want adults or governments to do?'],['最も関心のある世界の課題と理由は？','自分の国や日常生活でもその課題を見ますか？','大人や政府に何をしてほしいですか？'],'Possible perspectives include climate change, education access and peaceful cooperation, connecting global challenges with local actions.','気候変動、教育へのアクセス、平和な協力などを取り上げ、世界の課題と身近な行動を結びつけることが考えられます。'),
 entry(140,'2025-12-27','reflection','Reflecting on the people who supported us this year','今年支えてくれた人を振り返る',['Who is one person you want to thank this year, and why?','What did this person do that made a difference in your life?','How would you like to express your gratitude to them?'],['今年感謝したい人は誰ですか？なぜですか？','その人はあなたの人生にどんな影響を与えましたか？','どのように感謝を伝えたいですか？'],'Possible examples include appreciating a friend who listened or a teacher who encouraged a new challenge, and writing a thank-you message.','話を聴いてくれた友達や挑戦を応援してくれた先生に感謝し、メッセージで気持ちを伝えることなどが考えられます。'),
 entry(139,'2025-12-13','reflection','Our 2025 Journey — What We Gained This Year','2025年の歩み・今年得たもの',['What is your best memory in 2025?','What challenge did you overcome in 2025?','What did you learn or improve in 2025?'],['2025年の最高の思い出は？','2025年に乗り越えた課題は？','2025年に何を学び、上達しましたか？'],'Students might reflect on completing a difficult project, joining an international exchange, or becoming more comfortable speaking English.','難しい課題を終えたこと、国際交流への参加、英語で話すことへの自信などを振り返ることが考えられます。'),
 entry(138,'2025-11-15','friendship','Hello Hop — Make Friends Around the World!','Hello Hop：世界中に友達を作ろう！',[],[],'Possible discoveries include shared interests, new ways to start a conversation, and the value of asking thoughtful follow-up questions.','共通の趣味、会話のきっかけ、相手に関心を持って質問することの大切さなどの気づきが考えられます。'),
 entry(137,'2025-04-19','culture','Understanding Fasting: Mind, Body, and Culture','断食を知る：心・身体・文化',['What experiences or feelings are associated with going longer than usual without eating?','Why do some people fast for religious or other reasons?','What challenges might people experience?'],['普段より長く食事をとらない経験にはどんな気持ちが伴いますか？','宗教などの理由で断食をする人がいるのはなぜですか？','どんな困難があり得るでしょうか？'],'An illustrative cultural reflection is that religious practices vary and respect and understanding are important. This is a cultural discussion, not dietary advice.','宗教的な慣習は多様であり、相互理解と尊重が大切だという気づきが考えられます。文化についての議論であり、食事制限を勧めるものではありません。'),
 entry(136,'2025-03-15','global','Recycle for a Better Future','より良い未来のためのリサイクル',['Why is recycling important, and how does it benefit the environment?','What are some creative ways to recycle or reuse materials in your daily life?','How can schools and communities encourage better recycling habits?'],['リサイクルはなぜ大切で、環境にどう役立ちますか？','日常生活での創造的な再利用方法は？','学校や地域でリサイクル習慣を促すには？'],'Possible ideas include sorting waste, reusing containers and organizing school recycling projects.','ごみの分別、容器の再利用、学校でのリサイクル活動などのアイデアが考えられます。'),
 entry(135,'2025-03-01','reflection','2025: My Year, My Goals!','2025年：私の年、私の目標！',['What is one personal goal you have for 2025, and why is it important to you?','What steps are you planning to take to achieve your goal?','Have you already started working on it? If yes, how is it going? If not, what is your first step?'],['2025年の個人的な目標と、それが大切な理由は？','目標達成に向けてどんな計画がありますか？','すでに始めていますか？進み具合や最初の一歩は？'],'Possible goals are learning a new skill, practicing English regularly and breaking a big ambition into achievable steps.','新しい技能を学ぶ、英語を継続して練習する、大きな目標を達成可能な小さな段階に分けるといった考えが挙げられます。'),
];
export const categories={milestone:['Milestone','記念セッション'],mate:['Online Mate','オンラインメイト'],culture:['Culture & traditions','文化・伝統'],friendship:['Friendship','友情'],global:['Global issues & learning','世界の課題・学び'],guest:['Guest speaker','ゲスト講演'],reflection:['Reflection & goals','振り返り・目標']};
export const specialDetails={
 149:['A special Online Mate event: 21:05–21:55 JST, with the full 50 minutes devoted to making new friends.','オンラインメイト特別企画。日本時間21:05〜21:55の50分間を友達作りに使う回です。'],
 144:['Guest speaker Miki Enomoto studied peace studies and worked in business before spending two years supporting farmers in Nepal as a JICA volunteer. The flyer introduces her work with the Shanti Volunteer Association, delivering picture books to children around the world.','ゲストのMiki Enomotoさんは平和学を学び、企業勤務を経て、JICA海外協力隊としてネパールで2年間農家を支援。フライヤーでは、シャンティ国際ボランティア会で世界の子どもたちに絵本を届ける活動が紹介されています。'],
 138:['Hello Hop uses Zoom breakout-room shuffling to meet new conversation partners every 15 minutes.','Hello HopではZoomのブレイクアウトルームのシャッフル機能で約15分ごとに新しい会話相手と出会います。']
};
export const rooms=[
 ['16–17','Language Exchange','言語交流'],['18–19','Online Gaming','オンラインゲーム'],['20–21','Dream Big!','夢・目標'],['22–23','Movies & Series','映画・ドラマ'],['24–25','Music & Playlists','音楽'],['26–27','Travel Bucket List','旅行したい場所'],['28–29','AI & Technology','AI・テクノロジー'],['30–31','Photo Challenge','写真チャレンジ'],['32–33','Sports Talk','スポーツ'],['34–35','Books & Stories','本・物語'],['36–37','Art & Creativity','アート・創造性'],['38–39','Food Lovers','食べ物'],['40–41','Advice Corner','相談コーナー'],['42–43','Environment & Earth','環境・地球'],['44–45','Show & Tell','紹介・発表']
];
export const winnieSource='https://sites.google.com/wfps.tp.edu.tw/global-classroom-community/';
export const albums=[
 ['5YsYHqvjSq625NYy7','2024-02-02','Meeting in Japan','日本での交流'],
 ['k9RVCD9iakXbtFJZ8','2023-06-10','Global Classroom','グローバルクラスルーム'],
 ['Ye8J4ikS7MAEqHi67','2021-11-13','If I were the principal','もし私が校長なら'],
 ['sSVNhoD7nPtzSZJ86','2021-08-27','Taiwan trip','台湾の旅'],
 ['mQXpWi7p2b7LKvcg7','2021-08-21','Friendship drawing','友情の絵'],
 ['7Lr9Tc7KJ53ScCpS7','2021-08-14','Make a movie','映画を作ろう'],
 ['zSEipGWqLc1ZBpLv6','2021-07-31','Erasing something','何かを消すなら'],
 ['Bg81hqpMnN8Lvni98','2021-07-24','False memory of my country','自国に関する思い違い'],
 ['7tgsqn8n8PMHYi6v7','2021-07-15','Summer','夏'],
 ['8UkPEzTPYiZstdZ3A','2021-07-10','CEO','CEO'],
 ['JEQq9HeJdxfSrNp68','2021-07-09','Getting to know you','お互いを知る'],
 ['ThvuL38PqDmzqJaq6','2021-07-03','Would you rather?','どちらを選ぶ？'],
 ['jLfXoyZ5D71i5CxEA','2021-06-26','Helping foreigners in your country','外国から来た人を支える'],
 ['1vhGri63Hmjrg8NB9','2021-06-01','Chat rooms','チャットルーム'],
 ['2vFjWeAkDrrrx4L2A','2021-05-29','Natural disasters','自然災害'],
 ['TS9f5nev5rfvk7CdA','2021-05-22','A design to save the world','世界を救うデザイン'],
 ['i3NcofvbKgFVAB7N7','2021-05-01','Reduce food waste','食品ロスを減らす'],
 ['b63dkX6wQi7Tp3mw6','2021-04-10','Team','チーム'],
 ['bbuJyDLzfX4TQ8XdA','2021-03-27','Water','水'],
 ['GdvQwgKidw8tVzQT6','2021-03-12','Reflection and song','振り返りと歌'],
 ['12gLXf78kDuEACxw6','2020-11-05','Early Global Classroom (Nov–Dec)','初期の国際交流（11〜12月）']
];
export const galleryVideos=[
 ['3Qqf-WZdEXc','2026','Vol. 142 — AI and Students','第142回 AIと生徒'],
 ['1IoOTHzfUwo','2026','Vol. 141 — A World Issue I Care About','第141回 世界の課題'],
 ['xBnpCMe0SMk','2024','Global Classroom — December 21','グローバルクラスルーム 12月21日'],
 ['NOZpXzTvBF8','2024','Vol. 128 — Exploring the SDGs','第128回 SDGsを探究'],
 ['f1nCW2CSJOE','2023','Dream Destination','夢の旅行先'],
 ['YyoQ2CmZetw','2023','Nationality','国籍'],
 ['GDJ4Yqsv2gk','2023','Mother’s Day','母の日'],
 ['TEyvgK9UFCA','2022','Global Classroom — October 15','グローバルクラスルーム 10月15日'],
 ['_wHb2N6Ro5A','2022','Inequality','不平等'],
 ['UJqjgJJSN24','2022','What’s on your menu?','あなたのメニューは？'],
 ['D9aFYaN_MuA','2022','Why sleep is important','睡眠の大切さ'],
 ['srJWMZyCX14','2022','Endangered Mammals','絶滅危惧種の哺乳類'],
 ['qnEAH6eaiTQ','2022','Should People Speak Two Languages?','2つの言語を話すべき？'],
 ['Ksce-6Oefvo','2022','What does your school need to level up itself?','学校をより良くするために必要なこと'],
 ['Y9tMDHIXj38','','Vol. 111 — Global Classroom','第111回 グローバルクラスルーム']
];
// Published cover URLs from Winnie's Google Sites photo gallery; originals retain their source permissions.
const covers={
 i3NcofvbKgFVAB7N7:'AP1GczN8U1fLyQCY1JgIGTu71smq-gEbR3cSwbdLfWY4Q317ozYFFIKs5IAVrB_bsHqb5STNYArwCc3HevnK8oEOtt4wigjTNVWAk0uLbQ9Tsqit9N6gF5As',
 '1vhGri63Hmjrg8NB9':'AP1GczNlNsP-Fd-P26xchstZoO-clsVLdPd-EHtYs6v2I8Do8KXarcKVfo-RgYyovmGjxpdQx18pmHPRUCXeLS8CDipGUjEFZr_LWUANZuIPdg86zey0dSOK',
 '5YsYHqvjSq625NYy7':'AP1GczM059TLdYw87-qAeJqjPIl31IxIuRz1ZTtoIG5N4FmqqJ9HwqklZKH3HQ_aJVNn22cZ_f1_DvDZuKoqcMWY9rWJhthp38n9ypFBN5QRHyEHIjie02Dc',
 '12gLXf78kDuEACxw6':'AP1GczNOxnJnpueb0ADhOOHwO7y0Arv1yv9i15PyeNXgMushkibIMlIEwirYfL6ZIw0BrQLf1ZGsqa-tgXyeNIpsVpvCLexostOoF10cJ1W-Td7BKIm9otVC',
 '7Lr9Tc7KJ53ScCpS7':'AP1GczMkrvx-rRCpz_mjjHv7B2QJjsoLe542VsVbE-MdeIaqUlD-dRDLzlOSl_0e1p6DqAGeXspF-RSAkV8l4pjjIPTgP9HuYzo0kqjNeU1aJ2aI4DKrgIGv',
 '8UkPEzTPYiZstdZ3A':'AP1GczPSlt7X0wDW7BIGjK-NOTf5VjoH7U6WksDLy8dcUxCnUUgrjFW3aUunspf-8HQ6n7KLVC3p_oLqzFr8iutBNUcIYww1pSNQWVzeza4HqLUNpINoRM0b',
 jLfXoyZ5D71i5CxEA:'AP1GczP_j8Rcg6_C-GBoAT9Itlsp7Kz55Ub-77hVxxi0e2r94w0lLREH60E1zJBeEM8DScary4LJw7RnbK7UnsbAjQB706JNnzEIIOApPtoQBtQI7VKI0BTL',
 k9RVCD9iakXbtFJZ8:'AP1GczMUZ5czvajd2xYOXN5b-G00s5R-CGq5i_FiTDEpmxNRyfSJ-HrJ-WxXMlwFIuMyAaX7PbmaAQMddZK3-7P5UXq2HAdQaAXpyDlNwQGx9xkiH5_IOCIY',
 mQXpWi7p2b7LKvcg7:'AP1GczM5xGZaRoP8u4gziMqFNpxx3eQRAkta0va0FD3L5405gi1wE8ckJKEObT8L6eKMHw3cruK21wDNeI82spF211TZGmHXPockeQrl_wBHTCCG05eHK0D5',
 sSVNhoD7nPtzSZJ86:'AP1GczMpozhyXpYCT88HGSohm8pK7eo7LLKy7zvfMFNkvfD6hGHFnQ_ZY-SSQLZygqPQQ2A1rG_FmMWTruptsTocBpTeGPHHy2evMw_CA0jGZxsRQJd91tyF',
 zSEipGWqLc1ZBpLv6:'AP1GczPEaVkYCIQVpVGx73w4_ZDSK4OQU11J279s6PWNNXUXHhX8BNvWi2l3qFl30JzUb7vXq2XDbnL_tKl6CRwqUPNKu4EmhCw5MY6woNNDkehj1WpdDFAv',
 '7tgsqn8n8PMHYi6v7':'AP1GczOPeDKk0ZLzkum3PSH7x_maYGfvhswG60YAZmH5clb-ug1cleJbQcqETECqnoAUllJ0tU9SH0_H9r-a6x4uk69Ry1F_i4DF0Ov-BTIr4y_GmmP8JUBm',
 ThvuL38PqDmzqJaq6:'AP1GczN28H83guu39vw0iUxmNZ5h-9-4yQzFiRJrJn11D-YYNrjsCDvDjfbkqNm8hIJG3gi6y4XLn2QpT35nkBPrvt7l6lM7mKGdWmsat5bPXdOgekiGlNq6',
 JEQq9HeJdxfSrNp68:'AP1GczO75ar6M0jB7OQqADpGxnmtykhULBZ7ta21m3hAu-bsWA2mgIuJYy0n__prl3sqdMphnj92RLouAGKXqXV3dJ8uBtIlgHD4TylofN2EiP3nmH3XgcSK',
 '2vFjWeAkDrrrx4L2A':'AP1GczOrjo8EUUVD_7OSRhuqmJGdkSsv-fXzVJmT8XIorjb4ad3l6rjCPLzb9ammM_YtjqjpvqppiTUL2gEm02TSw0PgDbvjcTdkeWJVeiNoNcwCdTChbvd5',
 TS9f5nev5rfvk7CdA:'AP1GczP-xzXvl-F4_F8ZMzd5Z95nZ7yH5uWZSV5ZbJIjHlk98iCz04szEFUo2FFEakr4iQ9d7xonEpncGO4AWviIsg4PCWLEZiDU2xxoDdQ9ZTtTRNFsIgHC',
 b63dkX6wQi7Tp3mw6:'AP1GczPlX0AYkWlHzvLDLmupAS9hKcIYT4mVVzeXXoW9anmv03p9nOyJzifTCO_K1go3KzF1MBnZ9ia7t1IIYXey1hvczmxYTmGRbH1Rlwuuh9s15bVrPfQP',
 bbuJyDLzfX4TQ8XdA:'AP1GczOg6pUIA9L9f0krlXNnGHqj9_ok3p7vyyfNxEqyxKm9SYA-3-H_0llNgGvbnHmcTxonKXtg31_DAokChDsxm35QamhH7V4TF_EZzIK7nNEOVLr0cjOS',
 GdvQwgKidw8tVzQT6:'AP1GczPGagxBFFvoGbpkRhxvm07lZi9tvcKOBPNAoaC4xg8ckqmxrlFwSIFD1cpTODKROpB2f9e27SXyMgOXT4ZFoviOG2nrs-WlA4twtdiHBQtV88uAURxr',
 Ye8J4ikS7MAEqHi67:'AP1GczPrYXCbLgzqC6qV_DrM0sZOl6Yoao8A49zxC8HagtMt9jQ6jpgOn2yluKC7z-nA4ATdA0xjrgo2ymnd9NyvHtBz-d44LR6gTolGxOhmTmbUh5-r3cMx',
 Bg81hqpMnN8Lvni98:'AP1GczMcGfUa6_NIPobpHS27p5uwRpZH4IFvTklK9a4kqocVj__L2H93FImiA2tvFwtfQeoPXhkii2YIxiqaeLCO7kx8UOvb71O9vPh2Bh7Xr7cNJ8DwrA7Z'
};
export const cover=id=>covers[id]?'https://lh3.googleusercontent.com/pw/'+covers[id]+'=w600-h315-p-k':'';

// Local, metadata-stripped copies of the existing public album thumbnails.
export const localAlbumCover=id=>albums.some(a=>a[0]===id)?'/gc-archive/albums/'+id+'.webp':'';
