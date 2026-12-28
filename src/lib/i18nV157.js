import {SESSION_ACCESS_TRANSLATIONS_V269} from './sessionAccessTranslationsV269.js';
// GCC V15.7 — Japanese / English interface. Source strings are English UI copy.
// Never translate free-form user content, stored form values, IDs, dates or URLs.
import {EXTRA_LANGUAGE_OPTIONS_V204,SESSION_TRANSLATIONS_V204,JA_SESSION_UI_V204} from './sessionTranslationsV204.js';
const STORAGE_KEY='gcc-ui-language-v157';
const pairs=String.raw`
Student | 生徒
Are you a teacher or a student? | 先生ですか、それとも生徒ですか？
Register as a facilitator or register your class. | ファシリテーターやクラスとして参加登録します。
Register yourself with your school and supervising teacher. No account required. | 学校と担当の先生を入力して、自分で参加登録します。アカウントは不要です。
If your teacher has already registered your name for this session, you do not need to register again. | 先生がすでにあなたの名前を登録している場合、再登録は不要です。
Register another participant or class | 別の参加者・クラスを登録
Do not register the same student twice. | 同じ生徒を重複登録しないでください。
Teacher registration | 先生の参加登録
Student registration | 生徒の参加登録
Edit student registration | 生徒の参加登録を編集
Choose how to register your school or class. | 学校・クラスの登録方法を選んでください。
Reuse your school details and previous student lists. Add names after host approval. | 学校情報や以前の生徒名簿を利用できます。承認後に名前を登録できます。
Enter your school, participation type and students now, without signing up. | アカウントを作らずに学校、参加方法、生徒名簿を登録します。
Register yourself for this session · No account needed | このセッションに自分で登録 · アカウント不要
If your teacher has already registered your name, do not register again. | 先生がすでにあなたを登録している場合、再登録は不要です。
School name * | 学校名 *
Supervising teacher * | 担当の先生 *
Student display name * | 生徒の表示名 *
Grade / year * | 学年 *
Grade / year | 学年
Supervising teacher | 担当の先生
Use the name your school has approved for the room chart. No email address or account is needed. | ルーム表に表示する学校で許可された名前を入力してください。メールアドレスやアカウントは不要です。
Teacher name * | 先生の名前 *
Facilitator + students | ファシリテーター＋生徒
Students only (teacher is registration contact) | 生徒のみ（先生は登録担当）
Number of students (0 if undecided) | 参加する生徒数（未定なら0）
Enter one name per row. You can leave names blank and add them later. | 1行に1人の名前を入力してください。未入力の名前は後から追加できます。
Teacher Home | 先生のホーム
YOUR TEACHER SPACE | 先生のワークスペース
Your next global exchange starts here. | 次の国際交流を、ここから始めましょう。
Choose a starting point. Everything else stays in your workspace. | 最初の操作を選びましょう。そのほかの機能はメニューから利用できます。
Search sessions by time or country | 日時や国からセッションを探す
Publish a session for partner teachers | 世界の先生に向けてセッションを公開する
Pending requests | 未対応の参加申請
Create Session → | セッションを作成 →
No upcoming sessions yet. Create one to meet classrooms worldwide. | 開催予定はまだありません。セッションを作成して世界の教室とつながりましょう。
Open for partner teachers | 参加校を募集中
Profile & Community | プロフィール・交流
Language | 表示言語
English | 英語
Sign in | ログイン
Sign up | 新規登録
Join us | 参加登録
My GCC Account | GCCアカウント
Teacher Mode | 先生モード
Teacher Login | 先生ログイン
Earliest date & time | 開催日時が早い順
Latest date & time | 開催日時が遅い順
Earliest local time of day | 現地の開始時刻が早い順
Region A–Z | 地域順
Region | 地域
All regions | すべての地域
Americas | 南北アメリカ
Oceania | オセアニア
Admin Login | 管理者ログイン
Admin Mode | 管理者モード
Teacher access requires an approved profile. | 先生モードには承認済みプロフィールが必要です。
Could not sign out. Please try again. | ログアウトに失敗しました。再度お試しください。
Account | アカウント
My Requests | 参加申請
Teacher Network | 先生のネットワーク
My profile | マイプロフィール
My Profile | マイプロフィール
Host sign in | ホスト用ログイン
Host a Session | セッションを開催
Find a Session | セッションを探す
Facilitator / GC Host | ファシリテーター・GCホスト
Be a Facilitator / GC Host | ファシリテーター・GCホストになる
Create and share | 作成して共有
Search and join | 検索して参加
Support and connect | 交流をサポート
YOUR NEXT GLOBAL CLASSROOM STARTS HERE | 世界とつながる授業を、ここから
One classroom. | 一つの教室から。
A world of connections. | 世界へつながる。
Meet teachers around the globe, bring young people together, and make every exchange a new story. | 世界中の先生と出会い、子どもたちをつなぎ、交流から新しい物語を生み出しましょう。
Hosted by Global Classroom | Global Classroom が運営
GLOBAL CLASSROOM | グローバル・クラスルーム
Global Classroom Connect home | GCCホームに戻る
Account and management | アカウントと管理
More account options | アカウントメニューを開く
Choose your next step | 次に進むメニューを選ぶ
Host a Session — Create and share | セッションを開催・作成して共有
Find a Session — Search and join | セッションを探す・検索して参加
Be a Facilitator or GC Host — Support and connect | ファシリテーター・GCホストとして参加
Explore. Connect. Inspire. | 世界を知り、つながり、学び合おう。
GLOBAL CLASSROOM · TEACHER SPACE | グローバルクラスルーム・先生用ページ
Loading your school… | 学校情報を読み込み中…
Sign out | ログアウト
Create a global classroom session | 国際交流セッションを作成
Four quick steps to bring the world into your classroom. | 4つのステップで、世界とつながる授業を始めましょう。
One question at a time. Your saved draft is ready when you return. | 一つずつ質問に答えて進みます。保存した下書きから再開できます。
Start / resume session setup → | セッション作成を開始・再開 →
Save and close | 保存して閉じる
Done typing | 入力完了
What would you like to call your session? | セッションの名前は何にしますか？
Pick a starting idea or enter your own session name. | 交流のアイデアを選ぶか、自由にセッション名を入力しましょう。
When will your class connect? | いつ交流しますか？
Set the date and times in your school’s local time. | 自分の学校の現地時間で開催日時を設定しましょう。
How will students connect? | 生徒はどのように参加しますか？
Choose the illustrated format that fits your classroom. | 教室に合った交流形式をイラストから選びましょう。
How many students will participate? | 何人で交流しますか？
Enter your own students, total capacity and number of rooms. | 自校の生徒数、全体の定員、部屋数を入力しましょう。
Which students would you like to meet? | どの学齢の生徒と交流しますか？
Select your school level and the partner levels you welcome. | 自校の学齢と希望する交流相手の学齢を選びましょう。
What kind of exchange are you planning? | どのような国際交流にしますか？
Choose a session theme, or Other for your own topic. | 交流テーマを選びましょう。自由なテーマは「その他」を選択します。
Who is your ideal exchange partner? | どのような交流相手を希望しますか？
Specify ages, countries, languages and other preferences. | 年齢、国、言語などの希望を設定しましょう。
What will students do during the session? | 生徒は交流で何をしますか？
Describe the timed activities and the learning goals. | 活動の時間配分と学習目標を入力しましょう。
How will you connect online? | どのオンライン会議サービスを使いますか？
Choose the meeting platform and breakout settings. | 会議サービスとブレイクアウトルームの設定を選びましょう。
When should registration close? | 参加申込の締切はいつにしますか？
Set the deadline and add a flyer if you wish. | 申込締切を設定し、必要ならフライヤーを追加しましょう。
Review and publish | 確認して公開
Check the details before making your session discoverable. | 公開前にセッションの内容を確認しましょう。
1 · Basics | 1 · 基本情報
2 · Format | 2 · 交流形式
3 · Topics | 3 · テーマ
4 · Review | 4 · 確認
Step 1 of 4 · Tell us when you can connect | ステップ1 / 4 · 交流できる日時
Step 1 of 4 · When and where | ステップ1 / 4 · 日時と学校
Step 2 of 4 · Exchange format | ステップ2 / 4 · 交流形式
Step 3 of 4 · Topic and activities | ステップ3 / 4 · テーマと活動
Step 4 of 4 · Review and publish | ステップ4 / 4 · 確認して公開
Plan your session | セッションを計画しましょう
No need to enter your school or teacher details again. | 登録済みの先生・学校情報は自動入力されます。
Session name * | セッション名 *
e.g. Discover school life around the world | 例：世界の学校生活を紹介し合おう
Loading school… | 学校を読み込み中…
Approved teacher | 認証済みの先生
✓ Verified | ✓ 認証済み
Date * | 開催日 *
School time zone | 学校のタイムゾーン
From * | 開始時刻 *
Until * | 終了時刻 *
Enter your school's local time. GCC automatically shows matching times to teachers abroad. | 自分の学校の現地時間で入力してください。海外の先生には時差を換算して表示します。
Choose your exchange format | 交流方法を選びましょう
Pick one illustration, then choose the students you would like to meet. | イラストから交流形式を選び、交流する生徒の対象を設定します。
Individual devices | 生徒一人につき1台
Each student connects on a device | 生徒それぞれが端末で参加
Classroom to classroom | 教室対教室
One shared screen for the class | 教室全体で1台の画面を共有
Flexible / hybrid | ハイブリッド形式
Mix both formats | 個別端末と教室全体を組み合わせる
Students * | 生徒数 *
Breakout rooms * | ブレイクアウトルーム数 *
Your school level * | 自校の学齢 *
Partner school levels you welcome * | 交流相手として希望する学齢 *
You can select several grades, such as junior high and high school. | 中学生と高校生など、複数の学齢を選択できます。
Elementary | 小学生
Junior high | 中学生
High school | 高校生
University | 大学生
Mixed ages | 異なる学齢
Make your exchange memorable | 思い出に残る国際交流に
Choose a theme; language proficiency and learning goals are optional. | テーマを選びます。英語力や学習目標は任意入力です。
Session theme * | セッションのテーマ *
Culture and daily life | 文化・日常生活
SDGs / global challenges | SDGs・地球規模の課題
Mystery Skype | ミステリースカイプ
Language exchange | 言語交流
Global citizenship | 地球市民・国際理解
Free topic | 自由なテーマ
Other | その他
SDG goal | SDGsの目標
Any SDG goal | 指定しない
Specific topic (optional) | 具体的なテーマ（任意）
Specific topic * | 具体的なテーマ *
Enter a specific topic for Other. | その他を選択した場合は、具体的なテーマを入力してください。
Choose a session theme. | 交流テーマを選択してください。
e.g. Climate, local food, school traditions | 例：気候、郷土料理、学校行事
Languages spoken (optional) | 話せる言語（任意）
e.g. Japanese, English | 例：日本語、英語
English level (optional) | 英語レベル（任意）
Not specified | 指定しない
Beginner | 初級
Intermediate | 中級
Advanced | 上級
Mixed levels | 複数のレベル
Activities / goals (optional) | 活動内容・目標（任意）
What should students do during the exchange? | 生徒は交流でどのような活動をしますか？
Notes to partner teachers (optional) | 相手校の先生への連絡事項（任意）
Preparation and other details | 事前準備や補足情報
Ready to connect the world? | 世界とつながる準備はできましたか？
Check the details. You can go back and change anything before publishing. | 内容を確認しましょう。公開前なら戻って修正できます。
Publishing makes this session visible to approved teachers. It does not automatically create a Zoom meeting or send invitations. | 公開すると認証済みの先生が検索できます。Zoom会議の作成や招待メールの送信は行われません。
← Back | ← 戻る
Continue → | 次へ →
Publish session ✓ | セッションを公開 ✓
Your upcoming sessions | 自分の開催予定セッション
Sessions you can manage. | 管理できるセッションの一覧
Your school time zone | 学校のタイムゾーン
DISCOVER GLOBAL CLASSROOMS | 世界の教室と出会おう
Where will your classroom connect next? | 次はどの国の教室とつながりますか？
Find a partner by your available time or explore countries offering sessions. | 参加可能な時間帯や、募集中の国から交流相手を探せます。
Find by time | 時間から探す
Start with the hours you're available | 参加できる時間帯から検索
Explore world map | 世界地図から探す
Choose a country with an open session | 募集中の国を地図で選択
When can your class join? | 何時なら交流できますか？
Available time (your school time) | 参加できる時間（自校の時間）
Any time | すべての時間帯
Morning · 08:00–12:00 | 午前 · 08:00〜12:00
Afternoon · 12:00–17:00 | 午後 · 12:00〜17:00
Evening · 17:00–22:00 | 夕方以降 · 17:00〜22:00
Choose hours | 時間を指定する
Date (optional) | 開催日（任意）
From | 開始
Until | 終了
Results update automatically. Time zones and daylight saving are calculated for each session date. | 条件を変更すると自動検索します。時差とサマータイムは開催日ごとに計算します。
Explore available countries | 交流を募集している国
Only countries with currently open sessions are marked on the map. | 現在募集中のセッションがある国のみ表示しています。
Select the map to explore | 地図から国を選んでください
Choose from the list instead | 国名一覧から選ぶ
All available countries | すべての国
All countries | すべての国
More options · school level, SDGs, format & topic | 詳細検索 · 学齢・SDGs・交流形式・テーマ
Partner school level | 相手校の学齢
Any level | 指定しない
Session format | 交流形式
Any format | 指定しない
SDG topic | SDGsのテーマ
Any SDG | 指定しない
Keyword | キーワード
Culture, climate, language… | 文化・気候・言語など
Partner accepts my school level | 自校の学齢を受け入れるセッション
Matching sessions | 条件に合うセッション
Clear filters | 条件をクリア
YOUR TIME | 自校の現地時間
HOST TIME | ホスト校の現地時間
No sessions match yet. Try Any time or another date. | 条件に合うセッションがありません。「すべての時間帯」や別の日付を試してください。
No requests yet. | まだ申請はありません。
Request to Join → | 参加を申請 →
Send join request → | 参加申請を送信 →
Optional message to the host teacher | ホストの先生へのメッセージ（任意）
Message to the session host | セッションのホストへのメッセージ
✓ Request already submitted | ✓ 参加申請済み
Approve interest | 参加を承認
Decline | お断りする
Close session | 募集を終了
Requests you have sent | 送信した参加申請
Requests to join your sessions | 受け取った参加申請
No sessions published yet. | まだ公開したセッションはありません。
No countries have sessions yet. | 募集中の国はまだありません。
No open sessions from other countries yet. Try searching by time or return later. | 現在、ほかの国からの募集はありません。時間で探すか、後ほど確認してください。
No currently available sessions from other schools | 現在募集中のほかの学校はありません
Loading the world map… | 世界地図を読み込み中…
Country buttons are still available | 国名ボタンは引き続き利用できます
Map image unavailable. Please use the country buttons below. | 地図を表示できません。下の国名ボタンで選択してください。
Global Classroom Connect | グローバルクラスルーム・コネクト
Teacher Workspace | 先生用ワークスペース
Teacher sign in | 先生用ログイン
Teach locally. | 地域で教え、
Connect globally. | 世界とつながろう。
Every classroom is a doorway to the world. | どんな教室も世界への入り口になります。
Back to GCC | GCCのホームに戻る
Welcome back. Connect your classroom to the world. | おかえりなさい。世界の教室とつながりましょう。
Email address | メールアドレス
Email | メールアドレス
Password | パスワード
Current password | 現在のパスワード
New password | 新しいパスワード
Confirm password | パスワードの確認
Create an account | アカウントを作成
Create account | アカウントを作成
Forgot your password? Reset it by email | パスワードを忘れた方・メールで再設定
Have an invitation code? Activate access | 招待コードをお持ちですか？登録を有効にする
Private teacher invitation code | 先生用の招待コード
Activate access | 招待を有効にする
Log in | ログイン
Login | ログイン
Loading… | 読み込み中…
Loading... | 読み込み中…
Submit | 送信
Save | 保存
Cancel | キャンセル
Close | 閉じる
Next | 次へ
Back | 戻る
Previous | 前へ
Done | 完了
Edit | 編集
Delete | 削除
Update | 更新
Search | 検索
Filter | 絞り込み
Country | 国
Role | 役割
School | 学校
School name | 学校名
School type | 学校の種類
School level | 学齢
City | 市・都市
Region | 地域・州
Website | ウェブサイト
Personal website | 個人サイト
Name | 名前
Full name | 氏名
Title | 肩書き
Job title / subject | 役職・担当教科
Teacher | 先生
Teachers | 先生
Students | 生徒
Students joining | 参加する生徒数
Teacher email | 先生のメールアドレス
Student name | 生徒の氏名
Session | セッション
Sessions | セッション
Available sessions | 募集中のセッション
Session details | セッション詳細
Session name | セッション名
Registration | 登録
Registration details | 登録情報
Register | 登録する
Register a Session | セッションを登録
Host Dashboard | ホスト管理画面
Sessions | セッション
Event Management | イベント管理
Session Control Center | セッション管理
Schedule Planner | 日程管理
Exchange Matching (Host Tools) | 国際交流マッチング（管理者）
Join Requests | 参加申請
Teacher Invitations | 先生への招待
Teacher Applications | 先生の登録申請
New Teacher Approvals | 新しい先生の承認
School Library | 学校一覧
Teacher Database | 先生のデータベース
Participant Pool | 参加者一覧
Room Builder | ルーム割り当て
Round Overview | ラウンド別一覧
Teacher Registration | 先生の登録
Participant Session Board | 参加者用セッション表
Teacher Session Offers | 先生のセッション募集
Find Teacher Sessions | 先生のセッション検索
Registration Control (legacy) | 登録管理（旧版）
Events (legacy) | イベント管理（旧版）
Participant Board | 参加者ボード
Volunteer Team | ボランティアチーム
🌍 Home | 🌍 ホーム
← GCC Home | ← GCCホーム
Sessions | セッション一覧
Teacher Invitations | 先生の招待
✎ My Profile | ✎ マイプロフィール
Create Session | セッション作成
Find Session | セッション検索
My Requests | 自分の申請
Teacher Network | 先生のネットワーク
Facilitator / Host | ファシリテーター / ホスト
Close menu | メニューを閉じる
Open navigation menu | ナビゲーションメニューを開く
Host navigation | ホスト用メニュー
Teacher navigation | 先生用メニュー
Menu | メニュー
Welcome, teachers! | 先生方、ようこそ！
Bring classrooms together. | 世界の教室をつなぎましょう。
YOUR GLOBAL CLASSROOM IDENTITY | GCCの先生プロフィール
My Teacher Profile | 先生のプロフィール
Keep your information up to date and show the world who you are. | 登録情報を最新にして、世界の先生とつながりましょう。
Explore Teacher Network → | 先生のネットワークを見る →
Your photo | プロフィール写真
Show a friendly face to other GCC teachers. | GCCの先生たちにあなたを紹介しましょう。
📷 Change photo | 📷 写真を変更
Change photo | 写真を変更
Remove photo | 写真を削除
JPEG, PNG or WebP · 5 MB maximum. Optimized privately to WebP before upload. | JPEG・PNG・WebP形式、最大5MB。アップロード前にWebPへ圧縮します。
About you | あなたについて
Edit your teacher information whenever it changes. | 先生の登録情報はいつでも編集できます。
Languages spoken | 使用言語
Self-introduction | 自己紹介
(up to 3,000 characters) | （最大3,000文字）
Share your interests and how you teach. | 興味のあることや授業について紹介しましょう。
Links | 関連リンク
Optional HTTPS links to share with approved GCC teachers. | 認証済みの先生に共有するHTTPSリンク（任意）
Instagram | Instagram
Facebook | Facebook
Other social media | その他のSNS
Show my name, school, photo, introduction and links in the | 氏名・学校・写真・自己紹介・リンクを
approved GCC teacher directory | 認証済みの先生の一覧
You can switch this off at any time. | いつでも公開を停止できます。
Save my profile ✓ | プロフィールを保存 ✓
Your school | あなたの学校
School details are verified by the GCC host. | 学校情報はGCC管理者が確認しています。
School website (HTTPS) | 学校のウェブサイト（HTTPS）
School changes affect other teachers from your school. Your changes will be sent for host approval. The verified country and time zone must be corrected by the GCC host. | 学校情報を変更すると同じ学校の先生にも影響します。変更はホストの承認後に反映されます。国とタイムゾーンはGCC管理者にご連絡ください。
Request school information update → | 学校情報の修正を申請 →
Meet Our Global Team | 世界のGCCチーム
🌍 THE PEOPLE BEHIND THE CONNECTIONS | 🌍 世界の教室をつなぐ先生たち
Teachers welcoming classrooms across borders. Get to know the educators volunteering to make Global Classroom sessions happen. | 国境を越えて教室をつなぐ先生たちをご紹介します。国際交流を支える仲間に出会いましょう。
+ I'd love to help! | ＋ 私も協力したい！
All volunteers | すべてのボランティア
All educators | すべての先生
GCC teachers | GCCの先生
GCC Teacher | GCCの先生
Meet verified GCC educators across the world, including our volunteers and session hosts. | 世界のGCC認証済みの先生、ファシリテーターやセッションホストをご紹介します。
Share your teacher profile to appear in the Global Team gallery. Photos and introductions are optional. | 先生プロフィールを公開するとGCCチーム一覧に表示されます。写真と自己紹介は任意です。
Add profile details (optional) → | プロフィール情報を追加（任意） →
To appear in the gallery, only your verified teacher profile and sharing consent are required. A photo, introduction and website are optional. Email addresses and private availability notes are never displayed. Registration does not grant Host Admin access. | 認証済みの先生プロフィールと公開同意があれば一覧に掲載されます。写真・自己紹介・ウェブサイトは任意です。メールアドレスや非公開の活動メモは表示されません。管理者権限は付与されません。
Facilitators | ファシリテーター
GC session hosts | GCセッションホスト
Find a teacher | 先生を探す
Name, school or country | 先生名・学校名・国名
Loading our team… | チームを読み込み中…
Teacher profile | 先生のプロフィール
Close teacher profile | 先生のプロフィールを閉じる
Founder · Global Classroom | Global Classroom 創設者
Co-Founder · Global Classroom | Global Classroom 共同創設者
Facilitator | ファシリテーター
GC Session Host | GCセッションホスト
About this educator | 先生の紹介
I can help! → | 協力します！ →
Join the Global Classroom team | GCCチームに参加
Become a volunteer | ボランティアとして参加
I want to be a facilitator | ファシリテーターとして参加したい
I want to host a session | セッションのホストをしたい
SESSION ROOM CHART | ブレイクアウトルーム表
Find your breakout room | 自分のブレイクアウトルームを探す
Meet the world, one room at a time | ひとつのルームから世界とつながろう
Enter the 6-digit code from your teacher first. After verification, check five Zoom guidelines to open your breakout room chart. | 先生から配布された6桁コードを入力します。認証後にZoomの注意事項5枚を確認すると部屋割りを表示できます。
Session access code | セッションのアクセスコード
6-digit code | 6桁のコード
6-digit session access code | セッション用6桁アクセスコード
Verify code → | コードを確認 →
YOUR SESSION | あなたのセッション
Breakout rooms | ブレイクアウトルーム
Find a student or school | 生徒名・学校名で探す
Search names or school | 生徒名や学校名を検索
All rooms are shown below. Search to highlight your room. | すべてのルームが表示されています。検索すると該当する部屋が強調されます。
Private session information · Share the invitation only with participants. | 非公開のセッション情報です。招待は参加者にのみ共有してください。
Join Zoom ↗ | Zoomに参加 ↗
FACILITATORS | ファシリテーター
Invalid invitation link. Ask the session host for the current link. | 招待リンクが無効です。ホストの先生に最新のリンクを確認してください。
Code not accepted or invitation expired. Check with your teacher. | コードが正しくないか、招待の有効期限が切れています。先生に確認してください。
Please enter the six-digit session code. | 6桁のセッションコードを入力してください。
No matching student found. | 該当する生徒が見つかりません。
No results found. | 該当する結果がありません。
No matching rooms. | 該当するルームがありません。
YOUR ROOM | あなたのルーム
Your room | あなたのルーム
Zoom Netiquette | Zoomでのマナー
I have read and understood | 内容を読み、理解しました
I Understand | 内容を理解しました
Skip | スキップ
Sound on | 音声オン
Sound off | 音声オフ
Turn off confirmation sound | 確認音をオフにする
Turn on confirmation sound | 確認音をオンにする
OK! Confirmed | OK！確認しました
Overview | はじめに
Camera & Sound | カメラと音声
Your Zoom Name | Zoomの表示名
Good Online Manners | オンラインでのマナー
How to Join a Breakout Room | ブレイクアウトルームへの入り方
Continue | 続ける
Previous | 前へ
All rooms | すべての部屋
Your teacher has not published the arrangement yet. | 先生がまだ部屋割りを公開していません。
This session is not available. | このセッションは利用できません。
Loading sessions… | セッションを読み込み中…
Loading profile… | プロフィールを読み込み中…
Save changes | 変更を保存
Updated successfully | 更新しました
Session published! | セッションを公開しました！
Registration approved! | 登録を承認しました！
Registration declined. | 登録を却下しました。
Registration approved | 登録を承認しました
Request sent! | 参加申請を送信しました！
No email was sent. | メールは送信されません。
All volunteer roles | すべてのボランティアの役割
Before You Register | 参加登録の前に
One student = one device. Please check this important requirement. | 生徒1人につき端末1台が必要です。重要なルールを確認してください。
Every registered student needs their own device to join the breakout room. Sharing a device will cause room assignment problems. | 登録する生徒は全員、自分専用の端末でブレイクアウトルームに参加してください。端末を共有すると部屋割りに問題が起きます。
I Understand — Continue to Registration | 理解しました・登録へ進む
OK! Confirmed | OK！確認しました
← Global Classroom Connect | ← GCCホームに戻る
GLOBAL CLASSROOM CONNECT · TEACHER REGISTRATION | GCC · 先生の新規登録
Join Global Classroom | Global Classroomに参加
Bring your classroom closer to the world. | あなたの教室を世界へ近づけましょう。
Switch account | アカウントを切り替える
Your account | アカウント情報
Sign in and continue → | ログインして続ける →
Forgot password? | パスワードをお忘れですか？
Resend confirmation email | 確認メールを再送
Create an account, then confirm the link sent to your email. | アカウントを作成し、メールに届くリンクから認証してください。
Password (8 characters minimum) | パスワード（8文字以上）
Create account → | アカウントを作成 →
Teacher & school profile | 先生と学校の情報
Fields marked * are required. Websites and region are optional. | * は必須項目です。ウェブサイトと地域は任意です。
Personal website (HTTPS, optional) | 個人サイト（HTTPS・任意）
0 / 3000 characters | 0 / 3000文字
Clear face photograph (JPEG, PNG or WebP, 5 MB maximum) * | 顔写真（JPEG・PNG・WebP、最大5MB）*
Processed privately in your browser into a WebP image, maximum 512 pixels. | ブラウザ内で最大512pxのWebP画像に変換します。
School / organization name * | 学校・団体名 *
School website (HTTPS, optional) | 学校のウェブサイト（HTTPS・任意）
School type * | 学校の種類 *
Choose one | 選択してください
Public | 公立
Private | 私立
Independent / individual | 個人・独立
Other | その他
Country * | 国 *
Choose country | 国を選ぶ
Choose your country | 国を選択してください
City * | 都市 *
Region / prefecture / state (optional) | 地域・都道府県・州（任意）
School time zone (IANA) * | 学校のタイムゾーン（IANA）*
Submit for approval → | 審査を申請 →
Your application | 申請状況
Continue to Facilitator registration → | ファシリテーター登録へ進む →
Return to GCC home | GCCホームへ戻る
Choose how to access GCC | GCCへのアクセス方法を選ぶ
Tell other teachers about your teaching and interests | 教え方や関心のあることをほかの先生に紹介しましょう
GLOBAL CLASSROOM · VOLUNTEER TEAM | GCC · ボランティアチーム
GLOBAL CLASSROOM · GLOBAL TEAM | GCC · グローバルチーム
JOIN THE GLOBAL CLASSROOM TEAM | グローバルクラスルームのチームに参加
STEP 1 OF 3 | ステップ1 / 3
STEP 2 OF 3 | ステップ2 / 3
STEP 3 OF 3 | ステップ3 / 3
How would you like to help? | どのように協力したいですか？
Choose the roles you would like to support at Global Classroom-hosted sessions. | GCCが主催するセッションで希望する役割を選びましょう。
Breakout room facilitator | ブレイクアウトルームの進行役
Help international groups talk, listen and enjoy their exchange. | 国際交流グループで会話や傾聴を支援します。
Online session host / co-host | オンラインセッションのホスト・共同ホスト
Welcome participants and help coordinate Global Classroom sessions. | 参加者を迎え、セッションの進行をサポートします。
When could you help? | いつ協力できますか？
Tell our coordination team about your languages, time zone and availability. You can change this later. | 使用言語・タイムゾーン・都合の良い日時を教えてください。あとから変更できます。
Your experience and availability (optional) | 経験・参加可能な日時（任意）
🔒 This note is only for the Global Classroom coordination team, not the photo gallery. | 🔒 このメモは運営チームのみ閲覧でき、写真一覧には公開されません。
Ready to join the team? | チームに参加する準備はできましたか？
Your verified teacher profile will become your team card. There is no need to re-enter your name, school or face photograph. | 登録済みの先生プロフィールを使用します。名前・学校・顔写真の再入力は不要です。
Checking your teacher profile… | 先生のプロフィールを確認中…
I agree to show my name, face photograph, school, country, introduction and social links to approved GCC teachers in the Global Team gallery. | 氏名・顔写真・学校・国・自己紹介・SNSリンクを認証済みのGCCの先生に公開することに同意します。
Complete my teacher profile → | 先生プロフィールを完成させる →
Join the Global Team ✓ | GCCチームに参加 ✓
Close registration | 登録画面を閉じる
Registration progress | 登録の進捗
For example: I speak English and Japanese, and I'm available on Saturday evenings in Japan. | 例：英語と日本語が使え、日本時間の土曜夜に参加できます。
Your teacher profile & global directory | 先生プロフィールと世界の先生一覧
Complete your profile, then find teachers by country and school level. | プロフィールを完成させ、国や学齢から交流相手を探しましょう。
My teacher profile | 自分の先生プロフィール
Photo | 写真
Upload a photo (JPEG, PNG, WebP; max 5MB) | 写真をアップロード（JPEG・PNG・WebP、最大5MB）
Photos are resized to 512px and compressed to WebP before upload. They remain private unless you choose to appear in the teacher directory. | 写真は最大512pxに縮小してWebPで保存します。公開設定を有効にするまで非公開です。
Your name * | 氏名 *
Job title | 役職・担当教科
Languages (comma-separated) | 使用言語（カンマ区切り）
Introduction | 自己紹介
Your links help teachers stay in touch after the exchange. Use complete https:// links. | リンクは交流後の連絡に役立ちます。https://で始まるURLを入力してください。
My website | 自分のウェブサイト
Show my name, school, photo, introduction and social links to other approved GCC teachers. | 氏名・学校・写真・自己紹介・SNSリンクを認証済みGCC教員に公開する
Save profile | プロフィールを保存
Teachers around the world | 世界の先生たち
Only teachers who have opted in are listed. Email addresses are never shown. | 公開に同意した先生のみ表示します。メールアドレスは表示されません。
All levels | すべての学齢
Teacher, school, country | 先生名・学校・国
ONE SESSION · ONE TASK | 1つのセッションを順番に準備
Prepare your exchange, one step at a time. | 国際交流の準備を一歩ずつ進めましょう。
+ New session | ＋ 新しいセッション
Create a session | セッションを作成
Session title * | セッション名 *
Start time * | 開始時刻 *
End time * | 終了時刻 *
Time zone | タイムゾーン
Japan (JST) | 日本（JST）
Philippines | フィリピン
Vietnam | ベトナム
Indonesia | インドネシア
Malaysia | マレーシア
Sri Lanka | スリランカ
United Kingdom | イギリス
USA Eastern | 米国東部
Maximum students | 最大生徒数
Facilitators per room | 各部屋のファシリテーター数
1 person | 1人
2 people | 2人
No facilitator required | ファシリテーター不要
Create session → | セッションを作成 →
YOUR SESSION | 対象セッション
STEP 1 OF 4 | ステップ1 / 4
Get ready | 準備する
Next: Registrations → | 次へ：参加登録 →
Edit names | 氏名を編集
English A–Z letters only. Approved students are updated in the Participant Pool. | 英語のA〜Zのみ使用できます。変更した生徒名は参加者一覧にも反映されます。
Teacher name | 先生の氏名
Delete this session? | このセッションを削除しますか？
Type the exact session title to confirm | 確認のためセッション名を入力
Delete session permanently | セッションを完全に削除
Manage Global Classroom sessions | GCCのセッション管理
New password (8 characters minimum) | 新しいパスワード（8文字以上）
Confirm new password | 新しいパスワードを再入力
Save new password | 新しいパスワードを保存
Registered email address | 登録したメールアドレス
Send recovery email | パスワード再設定メールを送信
← Teacher sign in | ← 先生用ログイン
Never share your password with anyone. Check your spam folder if the email does not arrive. | パスワードを他人に教えないでください。メールが届かない場合は迷惑メールも確認してください。
Join a Session | セッションに参加する
1. Choose your session | 1. セッションを選ぶ
Select the exchange your class wants to join. | クラスが参加するセッションを選択してください。
Your invitation code * | 招待コード *
Your host shares the same registration link with everyone, but provides a separate code to each teacher. | 登録リンクは共通ですが、先生ごとに異なる招待コードが配布されます。
Available sessions * | 参加可能なセッション *
Loading upcoming sessions… | 開催予定のセッションを読み込み中…
These details are required so students can be mixed across schools and countries. | 学校・国をまたいで生徒を適切に配置するために必要な情報です。
School name * | 学校名 *
Teacher name * | 先生の氏名 *
Student names * | 生徒名簿 *
Paste a column of names, or two columns (Name + Grade), straight from Excel / Google Sheets. Maximum 500 students. | ExcelやGoogleスプレッドシートから生徒名（名前＋学年の2列も可）を貼り付けてください。最大500人です。
0 students detected | 0人の生徒を検出
Facilitators (optional) | ファシリテーター（任意）
Include teachers who can help facilitate breakout rooms. The host will assign individual rooms. | 進行をサポートする先生がいれば入力してください。部屋の配置はホストが行います。
Student lists are private to the host. The host checks and approves your submission before it enters room assignments. | 生徒名簿はホストのみ閲覧できます。ホストの承認後に部屋割りへ反映されます。
Submit registration ✓ | 参加登録を送信 ✓
Code provided by your host | ホストから配布されたコード
Official school name | 学校の正式名称
One facilitator's name per line | ファシリテーターの氏名を1行に1人ずつ
GLOBAL CLASSROOM CONNECT · SESSION GUIDE | GCC · セッション参加ガイド
Before you join your breakout room | ブレイクアウトルームに入る前に
Please read each of the five slides. First-time visitors must complete the guide. | 5枚の注意事項を確認してください。初回利用時は最後まで確認が必要です。
1 of 5 | 1 / 5
← Previous | ← 前へ
Skip (already completed) | スキップ（確認済み）
Your confirmation is remembered on this browser. Your session code was verified before this guide. | このブラウザでは確認済みの状態が保存されます。アクセスコードは認証済みです。
🎤 PRACTICE MODE | 🎤 英語練習モード
No account needed | アカウント不要
🏆 MY PRACTICE OVERVIEW | 🏆 練習の記録
Progress | 進捗
Average Accuracy | 平均一致率
Phrases practiced | 練習済みフレーズ
🎓 Student | 🎓 生徒
🎙️ Host / Facilitator | 🎙️ ホスト・進行役
⭐ Standard | ⭐ 標準
🚀 Advanced | 🚀 発展
🏆 Challenge | 🏆 チャレンジ
⚙ My profile | ⚙ マイプロフィール
YOUR ZOOM CONVERSATION TOOLKIT | Zoom英会話の練習
Choose a Stage | ステージを選ぼう
8 stages | 8ステージ
Select a stage to preview all the expressions before speaking. | 左側のステージを選んでフレーズを確認しましょう。
MODEL PHRASES / モデルフレーズ | モデルフレーズ / MODEL PHRASES
Choose a stage on the left / 左のステージを選択 | 左側からステージを選んでください
Select a model phrase to open Read This Aloud. / モデルフレーズを選ぶと音読画面が開きます。 | フレーズを選ぶと音読練習画面が開きます。
Practice ↗ | 音読する ↗
YOUR PRACTICE PHRASES | 練習するフレーズ
English for Real Zoom Exchanges | Zoomでの実際の国際交流に役立つ英語
← Back to Home | ← ホームに戻る
My Practice Overview | 練習の記録
⚙ My Profile | ⚙ マイプロフィール
Average accuracy | 平均一致率
← Change role / level | ← 役割・レベルを選び直す
STEP 1 / 4 | ステップ 1 / 4
STEP 2 / 4 | ステップ 2 / 4
STEP 4 / 4 · LEARNING SNAPSHOT | ステップ 4 / 4 · 学習状況
Your Practice Overview | 学習状況の確認
Your progress for the selected role and level. Ready for your next conversation? | 選択した役割・レベルの学習状況です。次の交流に向けて準備しましょう。
Learning progress | 学習の進み具合
Speaking attempts | 音読練習回数
Progress by Stage | ステージ別の進捗
Completed phrases in each stage | ステージごとの練習済みフレーズ
← Back to levels | ← レベル選択に戻る
← Back to Practice | ← 練習画面に戻る
Continue to Practice → | 練習を始める →
Return to Practice → | 練習に戻る →
▥ My Progress | ▥ 学習状況
♪ Sound On | ♪ 効果音オン
♪ Sound Off | ♪ 効果音オフ
More ↓ | すべて表示 ↓
Less ↑ | 閉じる ↑
✓ Save & Continue / 保存して次へ | ✓ 保存して次へ
Ready to begin! Choose any stage and build your confidence one phrase at a time. | さあ、始めましょう！ステージを選んで少しずつ自信をつけましょう。
All phrases practiced! Keep sharpening your accuracy and confidence. | 全フレーズを練習しました！さらにAccuracyと自信を高めましょう。
`;
// Convert the source dictionary to a Map; only exact authored UI strings translate.
export const JA_UI=Object.freeze(Object.fromEntries(
 pairs.trim().split('\n').map(line=>{
  const pivot=line.indexOf(' | ');
  return [line.slice(0,pivot),line.slice(pivot+3)];
 })
));
export const LOCALES=Object.freeze(['en','ja',...EXTRA_LANGUAGE_OPTIONS_V204.map(([code])=>code)]);
export function safeLocale(value){return LOCALES.includes(value)?value:'en';}
export function translateUiText(text,locale='ja'){
 if(safeLocale(locale)==='en'||typeof text!=='string')return text;
 const trimmed=text.trim();
 if(!trimmed)return text;
 let translated=SESSION_ACCESS_TRANSLATIONS_V269[locale]?.[trimmed]||(locale==='ja'?(JA_UI[trimmed]||JA_SESSION_UI_V204[trimmed]):SESSION_TRANSLATIONS_V204[locale]?.[trimmed]);
 if(!translated){
  let match=trimmed.match(/^(\d+)\s+rooms?\s*[·•]\s*(\d+)\s+students?$/i);
  if(locale==='ja'&&match)translated=`${match[1]}室 · ${match[2]}人の生徒`;
  match=trimmed.match(/^(\d+)\s+sessions?$/i);
  if(locale==='ja'&&!translated&&match)translated=`${match[1]}件のセッション`;
  match=trimmed.match(/^(\d+)\s+students?$/i);
  if(locale==='ja'&&!translated&&match)translated=`${match[1]}人の生徒`;
  match=trimmed.match(/^Room\s+(\d+)$/i);
  if(locale==='ja'&&!translated&&match)translated=`ルーム ${match[1]}`;
  match=trimmed.match(/^Step\s+(\d+)\s+of\s+4(?:\s*[·•]\s*(.+))?$/i);
  if(locale==='ja'&&!translated&&match)translated=`ステップ${match[1]} / 4${match[2]?' · '+(JA_UI[match[2]]||match[2]):''}`;
  match=trimmed.match(/^(\d+)\s+countries?\s+with\s+available\s+sessions?.*$/i);
  if(locale==='ja'&&!translated&&match)translated=`募集中の国：${match[1]}か国 · 地図のピンを選択`;
 }
 if(!translated)return text;
 const left=text.match(/^\s*/)?.[0]||'';
 const right=text.match(/\s*$/)?.[0]||'';
 return left+translated+right;
}
let locale='en';
try{locale=safeLocale(localStorage.getItem(STORAGE_KEY));}catch{/* Safari private mode */}
export function getGccLanguage(){return locale;}
export function setGccLanguage(value){
 locale=safeLocale(value);
 try{localStorage.setItem(STORAGE_KEY,locale);}catch{/* Browser may deny storage */}
 if(typeof document!=='undefined')document.documentElement.lang=locale;
 return locale;
}
// Managed translations track their original English source and last translated value,
// so a page can switch back to English without rebuilding or losing form inputs.
const originals=new WeakMap();
function localizedValue(node,original,value){
 const entry=originals.get(node);
 if(entry&&entry.last===value)return entry.source;
 return original;
}
function applyText(node){
 const current=node.nodeValue||'';
 const source=localizedValue(node,current,current);
 const target=translateUiText(source,locale);
 if(target!==current)node.nodeValue=target;
 originals.set(node,{source,last:target});
}
const attributes=['placeholder','aria-label','title','alt'];
const attrOriginals=new WeakMap();
const skipTags=new Set(['SCRIPT','STYLE','TEXTAREA','NOSCRIPT','CODE','PRE']);
function protectedNode(el){
 return el?.closest?.('[data-i18n-skip], [contenteditable], .gcc-v104-identity, .gcc-v104-person-meta, .gcc133-detail-bio, .gcc153-status[data-user-content], .gcc122-person-name, .gcc122-person-school')||false;
}
function applyElement(el){
 if(!el||el.nodeType!==1)return;
 if(skipTags.has(el.tagName)||protectedNode(el))return;
 let saved=attrOriginals.get(el);
 if(!saved){saved=new Map();attrOriginals.set(el,saved);}
 for(const attr of attributes){
  if(!el.hasAttribute(attr))continue;
  const current=el.getAttribute(attr);
  const last=saved.get(attr);
  const source=last&&current===last.last?last.source:current;
  const target=translateUiText(source,locale);
  if(target!==current)el.setAttribute(attr,target);
  saved.set(attr,{source,last:target});
 }
}
export function translateTree(root){
 if(typeof document==='undefined'||!root)return;
 if(root.nodeType===3){if(!protectedNode(root.parentElement))applyText(root);return;}
 if(root.nodeType!==1)return;
 applyElement(root);
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
  if(node.nodeType===3){
   if(!skipTags.has(node.parentElement?.tagName)&&!protectedNode(node.parentElement))applyText(node);
  }else applyElement(node);
 }
}
let observer=null,controller=null;
export function bindGccLanguage(root=document.getElementById('app'),isPublic=false){
 if(!root)return;
 observer?.disconnect();controller?.abort();
 controller=new AbortController();
 const signal=controller.signal;
 if(isPublic&&!root.querySelector('.gcc117-welcome,.gcc269-language')){
  const bar=document.createElement('div');
  bar.className='gcc157-public-lang';
  bar.innerHTML='<select data-lang-select aria-label="Select interface language"><option value="en">English</option><option value="ja">日本語</option></select>';
  root.append(bar);
 }
 const makeOptions=select=>{
   const present=new Set([...select.options].map(option=>option.value));
   for(const [code,label] of EXTRA_LANGUAGE_OPTIONS_V204){
     if(present.has(code))continue;
     const option=document.createElement('option');option.value=code;option.textContent=label;select.append(option);
   }
 };
 // Legacy home header may still render old EN/日本語 buttons.
 // Replace them with one selector instead of appending a third control.
 const home=root.querySelector('.gcc157-home-lang');
 if(home){
   home.replaceChildren();
   const chooser=document.createElement('select');chooser.setAttribute('data-lang-select','');
   chooser.setAttribute('aria-label','Select interface language');
   for(const [code,label] of [['en','English'],['ja','日本語']]){
     const option=document.createElement('option');option.value=code;option.textContent=label;chooser.append(option);
   }
   home.append(chooser);
 }
 root.querySelectorAll('[data-lang-select]').forEach(select=>{
  makeOptions(select);select.addEventListener('change',()=>{
   setGccLanguage(select.value);refresh();
  },{signal});
 });
function refresh(){
  document.documentElement.lang=locale;
  translateTree(root);
  root.querySelectorAll('[data-lang-select]').forEach(select=>{select.value=locale;});
  const group=root.querySelector('.gcc157-public-lang');
  if(group)group.setAttribute('aria-label',locale==='ja'?'表示言語を選択':'Choose interface language');
 }
 refresh();
 if(typeof MutationObserver!=='undefined'){
  // Async session lists, form validation and profile cards also switch languages.
  observer=new MutationObserver(records=>{
   for(const record of records){
    if(record.type==='characterData')translateTree(record.target);
    else for(const child of record.addedNodes)if(child.nodeType===1||child.nodeType===3)translateTree(child);
   }
  });
  observer.observe(root,{subtree:true,childList:true,characterData:true});
 }
 return {refresh,dispose(){observer?.disconnect();controller?.abort();}};
}
