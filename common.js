// 税額データ（2026年12月時点）。出典は各ページ下部。改正時はここだけ直す。
const TAX = {
  updated: "2026年12月",
  // 自動車税種別割（自家用乗用・年額）[上限cc, 2019/10以降登録, 2019/9以前登録]
  jidoshazei: [
    [1000,25000,29500],[1500,30500,34500],[2000,36000,39500],[2500,43500,45000],
    [3000,50000,51000],[3500,57000,58000],[4000,65500,66500],[4500,75500,76500],
    [6000,87000,88000],[Infinity,110000,111000]
  ],
  kei: {new:10800, old:7200, over13:12900}, // 軽自動車税種別割（四輪乗用自家用）
  // 自動車重量税（自家用乗用・0.5tあたり・1年あたり）
  juryo: {eco:2500, std:4100, y13:5700, y18:6300},
  juryoKei: {eco:2500, std:3300, y13:4100, y18:4400}, // 軽（1台・1年あたり）
  jibai: {futsu24:17650, kei24:17540} // 自賠責 24か月（本土）
};
function yen(n){return Math.round(n).toLocaleString("ja-JP")+"円";}
function num(id){const v=parseFloat(String(document.getElementById(id).value).replace(/,/g,""));return isNaN(v)?0:v;}
function val(id){return document.getElementById(id).value;}
// 自動車税（普通車）
function calcJidoshazei(cc, regYear, regMonth, age, isEV){
  if(isEV) return {tax:25000, note:"電気自動車（2019年10月以降の区分）"};
  const newRule = regYear>2019 || (regYear===2019 && regMonth>=10);
  const row = TAX.jidoshazei.find(r=>cc<=r[0]);
  let base = newRule ? row[1] : row[2];
  let note = newRule ? "2019年10月以降登録の税額" : "2019年9月以前登録の税額";
  if(age>=13 && !isEV){ // 約15%重課（ガソリン・ディーゼル車。HV等は対象外）
    const old = row[2];
    base = Math.floor(old*1.15/100)*100;
    note = "13年超の重課（約15%増）";
  }
  return {tax:base, note};
}
function calcKeiTax(regYear, regMonth, age){
  if(age>=13) return {tax:TAX.kei.over13, note:"13年超の重課"};
  const newRule = regYear>2015 || (regYear===2015 && regMonth>=4);
  return newRule ? {tax:TAX.kei.new, note:"2015年4月以降の新規検査"} : {tax:TAX.kei.old, note:"2015年3月以前の新規検査"};
}
// 重量税（1年あたり）
function calcJuryo(isKei, weightKg, age, eco){
  const t = isKei ? TAX.juryoKei : TAX.juryo;
  let rate = eco ? t.eco : age>=18 ? t.y18 : age>=13 ? t.y13 : t.std;
  const label = eco ? "エコカー（本則税率）" : age>=18 ? "18年超" : age>=13 ? "13年超" : "13年未満";
  if(isKei) return {perYear:rate, label};
  const units = Math.max(1, Math.ceil(weightKg/500));
  return {perYear:rate*units, label:label+`・${units*0.5}tまで`};
}
function ageFrom(y,m){const now=new Date();return (now.getFullYear()-y)+((now.getMonth()+1-m)/12);}
