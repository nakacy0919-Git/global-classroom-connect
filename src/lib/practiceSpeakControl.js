// The same button starts, stops and retries; state is independent of speech API events.
export const retryLabels={
 en:'↻ Try Again',ja:'↻ もう一度挑戦',ko:'↻ 다시 시도',vi:'↻ Thử lại',id:'↻ Coba lagi',es:'↻ Intentar de nuevo',pt:'↻ Tentar novamente',zh:'↻ 再试一次','zh-TW':'↻ 再試一次',my:'↻ ထပ်မံကြိုးစားပါ',th:'↻ ลองอีกครั้ง',ne:'↻ फेरि प्रयास गर्नुहोस्',ru:'↻ Попробовать снова',ta:'↻ மீண்டும் முயலுங்கள்',hi:'↻ फिर से प्रयास करें',ar:'↻ حاول مرة أخرى',hy:'↻ Փորձել կրկին',el:'↻ Δοκιμάστε ξανά',tr:'↻ Tekrar dene',fil:'↻ Subukan muli',ms:'↻ Cuba lagi',fr:'↻ Réessayer'
};
export function speakControlState({recording=false,ending=false,retry=false}={}){
 return ending?'scoring':recording?'recording':retry?'retry':'ready';
}
