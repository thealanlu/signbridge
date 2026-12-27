import forms from './zh-asl.json';

const chinese:Record<string,string[]> = forms;
export function chineseForms(title:string){return chinese[title]??[]}
export const hasHan=(s:string)=>/\p{Script=Han}/u.test(s);
// Common traditional characters in the supported phrase set. Leave unknown
// characters intact so an unmatched clause cannot become an exact match.
const traditional:Record<string,string>=Object.fromEntries(
  '愛爱嗎吗謝谢請请見见歡欢學学習习們们國国語语麼么認认識识興兴個个聽听聾聋誰谁點点間间廁厕衛卫裡里兒儿這这錢钱書书寫写車车醫医師师護护媽妈親亲幫帮餓饿飯饭難难開开傷伤過过時时幾几現现對对樣样會会體体還还來来複复給给買买機机貴贵飛飞問问發发說说門门譯译員员飲饮熱热關关係系錯错張张邊边進进慮虑聖圣誕诞樂乐氣气願愿電电話话鐵铁廣广東东灣湾龍龙為为訴诉後后遲迟結结萬万與与兩两種种長长麵面試试貓猫導导簡简單单尋寻輕轻讓让廳厅館馆燒烧湯汤鋪铺題题鐘钟險险緊紧覺觉趕赶績绩別别須须爺爷嬰婴魚鱼雞鸡鹽盐藥药樹树藍蓝綠绿紅红練练讀读腦脑禱祷經经準准備备業业'.match(/../gu)!.map(pair=>[pair[0],pair[1]])
);
export function simplify(value:string){
  return value.normalize('NFKC').toLowerCase().replace(/\p{Script=Han}/gu,c=>traditional[c]||c);
}
export function zhKey(value:string){
  return simplify(value).replace(/[\s！!。.,，、？?]+/gu,'');
}
const byChinese=new Map<string,string>();
for(const [title,aliases] of Object.entries(chinese)){
  for(const alias of aliases){
    const key=zhKey(alias);
    if(byChinese.has(key)&&byChinese.get(key)!==title)throw new Error('Ambiguous Chinese phrase '+alias);
    byChinese.set(key,title);
  }
}
export function englishFor(text:string){return byChinese.get(zhKey(text))}
