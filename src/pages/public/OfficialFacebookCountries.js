// Facebook Group Insights, メンバー－国 (トップ国), 2026-12-27.
// All listed rows, including territories. The report is a top-country list, not nationality evidence.
export const facebookCountries = Object.freeze([
  Object.freeze(['VN', 1234]), // ベトナム
  Object.freeze(['TW', 610]), // 台湾
  Object.freeze(['IN', 388]), // インド
  Object.freeze(['ID', 388]), // インドネシア
  Object.freeze(['PH', 383]), // フィリピン
  Object.freeze(['MY', 303]), // マレーシア
  Object.freeze(['KR', 272]), // 韓国
  Object.freeze(['JP', 223]), // 日本
  Object.freeze(['RO', 209]), // ルーマニア
  Object.freeze(['TR', 190]), // トルコ
  Object.freeze(['PK', 184]), // パキスタン
  Object.freeze(['US', 183]), // 米国
  Object.freeze(['BD', 151]), // バングラデシュ
  Object.freeze(['NG', 135]), // ナイジェリア
  Object.freeze(['EG', 125]), // エジプト
  Object.freeze(['MX', 124]), // メキシコ
  Object.freeze(['TH', 106]), // タイ
  Object.freeze(['IT', 106]), // イタリア
  Object.freeze(['GR', 104]), // ギリシャ
  Object.freeze(['PL', 99]), // ポーランド
  Object.freeze(['MA', 97]), // モロッコ
  Object.freeze(['TN', 94]), // チュニジア
  Object.freeze(['AR', 90]), // アルゼンチン
  Object.freeze(['GE', 85]), // ジョージア
  Object.freeze(['MM', 85]), // ミャンマー
  Object.freeze(['UA', 66]), // ウクライナ
  Object.freeze(['LK', 64]), // スリランカ
  Object.freeze(['DZ', 62]), // アルジェリア
  Object.freeze(['FR', 54]), // フランス
  Object.freeze(['BG', 46]), // ブルガリア
  Object.freeze(['CO', 45]), // コロンビア
  Object.freeze(['ZA', 45]), // 南アフリカ
  Object.freeze(['AM', 45]), // アルメニア
  Object.freeze(['NP', 44]), // ネパール
  Object.freeze(['KE', 42]), // ケニア
  Object.freeze(['GB', 41]), // イギリス
  Object.freeze(['BR', 37]), // ブラジル
  Object.freeze(['GH', 37]), // ガーナ
  Object.freeze(['ES', 36]), // スペイン
  Object.freeze(['PT', 35]), // ポルトガル
  Object.freeze(['MK', 34]), // 北マケドニア
  Object.freeze(['IL', 31]), // イスラエル
  Object.freeze(['MN', 31]), // モンゴル
  Object.freeze(['HR', 30]), // クロアチア
  Object.freeze(['AZ', 28]), // アゼルバイジャン
  Object.freeze(['RU', 27]), // ロシア
  Object.freeze(['HU', 27]), // ハンガリー
  Object.freeze(['UZ', 26]), // ウズベキスタン
  Object.freeze(['SE', 26]), // スウェーデン
  Object.freeze(['PE', 26]), // ペルー
  Object.freeze(['AU', 25]), // オーストラリア
  Object.freeze(['LB', 22]), // レバノン
  Object.freeze(['CA', 22]), // カナダ
  Object.freeze(['AL', 22]), // アルバニア
  Object.freeze(['SA', 21]), // サウジアラビア
  Object.freeze(['PS', 20]), // パレスチナ
  Object.freeze(['AE', 18]), // アラブ首長国連邦
  Object.freeze(['LY', 17]), // リビア
  Object.freeze(['LT', 17]), // リトアニア
  Object.freeze(['MD', 17]), // モルドバ
  Object.freeze(['KH', 17]), // カンボジア
  Object.freeze(['RS', 17]), // セルビア
  Object.freeze(['JO', 16]), // ヨルダン
  Object.freeze(['CM', 16]), // カメルーン
  Object.freeze(['UG', 16]), // ウガンダ
  Object.freeze(['IQ', 16]), // イラク
  Object.freeze(['ET', 15]), // エチオピア
  Object.freeze(['CN', 15]), // 中国
  Object.freeze(['CZ', 15]), // チェコ共和国
  Object.freeze(['BO', 13]), // ボリビア
  Object.freeze(['CL', 13]), // チリ
  Object.freeze(['LR', 13]), // リベリア
  Object.freeze(['BA', 12]), // ボスニア・ヘルツェゴビナ
  Object.freeze(['DE', 12]), // ドイツ
  Object.freeze(['LA', 12]), // ラオス
  Object.freeze(['SY', 12]), // シリア
  Object.freeze(['EC', 12]), // エクアドル
  Object.freeze(['MG', 11]), // マダガスカル
  Object.freeze(['AF', 11]), // アフガニスタン
  Object.freeze(['QA', 11]), // カタール
  Object.freeze(['MW', 11]), // マラウイ
  Object.freeze(['BW', 11]), // ボツワナ
  Object.freeze(['SG', 11]), // シンガポール
  Object.freeze(['OM', 11]), // オマーン
  Object.freeze(['TZ', 10]), // タンザニア
  Object.freeze(['KG', 10]), // キルギス
  Object.freeze(['PG', 10]), // パプアニューギニア
  Object.freeze(['BJ', 9]), // ベナン
  Object.freeze(['CR', 9]), // コスタリカ
  Object.freeze(['HK', 9]), // 香港
  Object.freeze(['KZ', 8]), // カザフスタン
  Object.freeze(['ZM', 8]), // ザンビア
  Object.freeze(['IR', 8]), // イラン
  Object.freeze(['NL', 7]), // オランダ
  Object.freeze(['DK', 7]), // デンマーク
  Object.freeze(['CY', 7]), // キプロス
  Object.freeze(['NO', 6]), // ノルウェー
  Object.freeze(['SV', 6]), // エルサルバドル
  Object.freeze(['SK', 6]), // スロバキア
  Object.freeze(['PR', 6]), // プエルトリコ
]);
export const listedMembers = facebookCountries.reduce((sum, [, count]) => sum + count, 0);

// Geographic grouping for the gallery (UN M49 regional convention, with Central
// America and Caribbean included in North America). Territories follow location.
export const communityContinents = Object.freeze([
  ['142','VN TW IN ID PH MY KR JP TR PK BD TH GE MM LK AM NP IL MN AZ UZ LB SA PS AE KH JO IQ CN LA SY AF QA SG OM KG HK KZ IR CY'],
  ['150','RO IT GR PL UA FR BG GB ES PT MK HR RU HU SE AL LT MD RS CZ BA DE NL DK NO SK'],
  ['002','NG EG MA TN DZ ZA KE GH LY CM UG ET LR MG MW BW TZ BJ ZM'],
  ['003','US MX CA CR SV PR'],
  ['005','AR CO BR PE BO CL EC'],
  ['009','AU PG'],
].map(([region,codes])=>Object.freeze({region,codes:Object.freeze(codes.split(' '))})));
const continentByCountry = new Map(communityContinents.flatMap(({region,codes})=>codes.map(code=>[code,region])));
export const communityContinentFor = code => continentByCountry.get(code);
