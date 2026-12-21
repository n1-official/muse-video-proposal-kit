'use strict';
const $=id=>document.getElementById(id);
const val=(id,otherwise)=>$(id).value.trim()||otherwise;
const num=n=>String(n).padStart(2,'0');
const navigation=[...document.querySelectorAll('nav a')];
let timer;
function toast(s){$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2600)}
function showPanel(){
 const hash=location.hash;
 if(hash==='#guide'){$('guide').open=true;$('guide').scrollIntoView();return}
 const i=Math.max(0,navigation.findIndex(a=>a.hash===hash));
 navigation.forEach((a,k)=>{
   if(k===i)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');
   $(a.hash.slice(1)).hidden=k!==i;
 });
 const next=navigation[(i+1)%6];
 $('next').href=next.hash;
 $('next').textContent=i===5?'最初に戻る　提案先を探す':'次へ　'+next.innerText.replace(/^\d+\s*/, '');
 if(hash)document.querySelector('.workspace').scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',showPanel);
document.addEventListener('click',async e=>{
 const a=e.target.closest('a');
 if(a?.hash&&a.hash===location.hash)showPanel();
 const b=e.target.closest('[data-copy]');if(!b)return;
 const target=$(b.dataset.copy);
 try{await navigator.clipboard.writeText(target.textContent);toast('コピーしました')}
 catch{const range=document.createRange();range.selectNodeContents(target);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);toast('選択した文章をコピーしてください')}
});
const prompts=[
 ['近所のお店を探す','Instagramのプロフィールに自店サイトへのリンクが見当たらない店舗を最大【件数】軒探してください。直近3か月以内に投稿のある個人店・小規模店を優先し、チェーン本部や紹介アカウントは除外。フォロワー数は不問です。予約サイトやSNSへのリンクだけなら候補に残し、リンク集は行き先を確認。店名と地域でもWeb検索してください。店名・地域・アカウントURL・投稿数・フォロワー数・最終投稿日・リンク先・Webでの確認結果を表に。'],
 ['駅から歩ける範囲に絞る','指定した駅・エリアの中心から徒歩10分圏内と確認できる店舗を最大5軒。徒歩分数とその根拠、店舗の案内ページを添えてください。分数の根拠がない場合は別枠にしてください。'],
 ['公式サイトの有無を確認する','候補ごとにInstagramのプロフィールにあるリンクをたどり、店名・住所・支店名でも検索。簡易ページのみ確認／公式サイトあり／見つからず／情報不足・保留に分類してください。ブランド本部や運営元のサイトに当該店の掲載がある場合も公式サイトありとし、同名店は所在地で区別。グルメサイトや予約サービスは別列にし、見つからないだけで「存在しない」と断定しないでください。'],
 ['予約までの流れを点検する','お客さんがプロフィールから予約方法を見つけるまでの手順を、候補ごとに整理してください。迷いそうな点と改善案を各1つ。予約や送信はしないでください。'],
 ['写真が充実したお店を選ぶ','候補のうち、商品・店内・外観の写真が公開されている店舗を探してください。店提供と投稿者提供を分け、媒体ごとの確認先と確認できた枚数だけを記入。投稿数を写真数に換算せず、重複の可能性のある媒体の枚数は足さないでください。見本の一番上に合いそうな写真と理由を提案。掲載許可は別途確認としてください。'],
 ['初めての人が迷う点を探す','候補を初来店のお客さんの視点で比較。料金、内容、所要時間、場所、予約方法がひと目でわかるかを整理し、別々のページに散らばっている情報を1ページにまとめる案を示してください。'],
 ['看板商品から提案を考える','各店の公式発信から、お店自身が紹介している商品やサービスを1つずつ抽出。根拠になる投稿を示し、紹介ページの見出しを20字以内で考えてください。人気順位や売上は推測しないでください。'],
 ['SNS・動画の提案を考える','候補の公開投稿から、よく紹介している内容と、初めての人が知りたい情報を比較してください。固定投稿1本、短い動画1本の企画を、それぞれの店の特徴に合わせて提案してください。'],
 ['候補を比較表にまとめる','これまでに調べた候補の重複や別支店の混同を確認して整理してください。店名、参照URL、公式サイトの状況、写真の種類、予約方法、提案の切り口、未確認事項の順に表で出してください。'],
 ['最初の1軒を決める','候補を「店舗情報の出典が一致」「店が提供した写真が多い」「商品説明と価格が充実」「ページ構成を組みやすい」の4条件で比較。おすすめの1店と理由、次点との差、お店に確認することを示してください。候補が足りなければ追加条件を教えてください。']
];
$('prompts').innerHTML=prompts.map(([title],i)=>'<details '+(i?'':'open')+'><summary><i>'+num(i+1)+'</i>'+title+'</summary><pre id="prompt'+i+'"></pre><button data-copy="prompt'+i+'">プロンプトをコピー</button></details>').join('');
function updatePrompts(){
 const place=val('area','【地域・駅名】'),type=val('type','【業種】');
 prompts.forEach(([,task],i)=>{
  $('prompt'+i).textContent='対象は「'+place+'」の「'+type+'」です。'+(i>1?'この会話の候補リストを使い、リストがなければ私に提示を求めてください。':'')+'\n\n' +task.replace('【件数】',String(Math.min(50,Math.max(1,Math.floor(Number($('target').value)||10)))))+'\n\n公開されている店舗情報だけを使い、出典URLと確認日を添えてください。閲覧できない場合は無理に補わず、必要な資料を私に聞いてください。調査は1件ずつ進め、アクセス制限が出た時点で中止し、確認できた範囲だけを報告してください。フォローやDM送信は不要です。';
 });
}
const questions=[
 ['店名と支店名','店名と支店名の正式な表記を教えてください。'],
 ['住所・行き方','住所と最寄り駅からの行き方を教えてください。'],
 ['営業時間と休業日','曜日ごとの営業時間・定休日・最終受付はいつですか？'],
 ['看板商品・サービス','最初に紹介したい商品やサービスと、こだわりは何ですか？'],
 ['料金と適用条件','最新の税込料金と、利用条件がわかる資料はありますか？'],
 ['商品や施術の写真','メインに使用できる商品・施術の写真はありますか？'],
 ['外観・店内の写真','外観や内装が伝わる写真をご提供いただけますか？'],
 ['画像や文章の使用許可','掲載可能な素材と、人物の写り込みやクレジットの条件を教えてください。'],
 ['予約・問い合わせ先','予約や問い合わせに使う正しいURLや電話番号を教えてください。'],
 ['公開前の確認方法','公開前にどなたに、どの方法で最終確認をお願いできますか？']
];
$('checks').innerHTML=questions.map(([title])=>'<label class="check"><input type="checkbox">'+title+'</label>').join('');
['shop','shop2','shop3','facts','facts2'].forEach(id=>$(id).oninput=()=>{
 const group=id.startsWith('shop')?['shop','shop2','shop3']:['facts','facts2'];
 group.forEach(other=>{if(id!==other)$(other).value=$(id).value});
});
$('letters').innerHTML=['最初のDM','店頭でのひと言','見本を見たいと返信が来たら','料金を聞かれたら'].map((title,i)=>'<div class="output"><h3>'+title+'</h3><pre id="letter'+i+'"></pre><button data-copy="letter'+i+'">文面をコピー</button></div>').join('');
function refresh(){
 updatePrompts();
 const shop=val('shop','【店名】'),source=val('source','未入力'),purpose=$('purpose').value;
 $('research').textContent=shop+'の公開情報を調査してください。参照先は「'+source+'」。店舗情報は項目・値・出典URL・更新日・確認日を表にし、営業時間や料金は複数の出典を照合。異なる場合は両方を記録し、確定できるまで掲載保留としてください。写真は用途・掲載元URL・確認できた枚数・撮影者・掲載許可・不足素材を別表に。未許可の画像は転載せず、最後にお店に聞く質問をまとめてください。';
 $('handoff').textContent=shop+'の試作サイトを制作担当に渡すため、既存資料だけから次の8章を1ファイルにまとめてください。新たな調査や推測は不要です。確認資料と食い違う情報は掲載せず、質問として残してください。'+String.fromCharCode(10,10)+['1. 目的と前提　提案用デモと明記。公開はしない。目的は「'+purpose+'」。','2. 確定情報　基本情報と特徴、価格などを出典付きで。確認メモ　'+val('facts','資料を参照'),'3. 掲載しない情報　未確定項目、矛盾、古い価格、使用できない写真。追加指定　'+val('exclude','なし'),'4. 写真一覧　用途、ファイル名、寸法、出典、許可状況、要撮り直しを整理。','5. 掲載文案　見出し2案、店紹介、商品紹介、アクセス。','6. サイト構成　各セクションに使う写真と文章の対応表。デザイン案は「'+$('tone').value+'」。','7. 制作指示　スマホ対応の静的サイト一式。写真の出典を残し、未確認の価格・席数・ロゴ・沿革は創作しない。最後に表示、リンク、事実関係を点検。','8. 参考資料　出典と確認日、残る質問。参照先　'+source].join(String.fromCharCode(10));
 const boxes=[...$('checks').querySelectorAll('input')];
 const pending=questions.filter((_,i)=>!boxes[i].checked);
 $('count').textContent=(10-pending.length)+' / 10';
 $('progress').value=10-pending.length;
 $('questions').textContent=shop+'　ご担当者さま\n'+(pending.length?'サイトの見本を作るため、以下を確認させてください。\n'+pending.map(q=>'・'+q[1]).join('\n'):'全項目を確認しました。公開前に内容の最終確認をお願いします。');
 $('instruction').textContent=['「'+shop+'」への提案用に、スマホで見やすい1ページのWebサイトを試作してください。公開はせず、試作であることを明示してください。','目的　'+purpose+'\n最初に伝える魅力　'+val('feature','確認済み情報から選ぶ。足りなければ質問してください。')+'\nデザイン　'+$('tone').value,'使用できる事実・素材\n'+val('facts','未入力。店名と素材を確認するまで仮の見出しだけにしてください。')+'\n確認元　'+source,'掲載しない情報　'+val('exclude','未確定の内容すべて'),'確認待ち　'+(pending.map(q=>q[0]).join('、')||'なし')+'。不足や矛盾がある項目は掲載せず、別途質問リストにしてください。価格・実績・口コミは創作せず、写真は使用許可のあるものだけ。','ページ構成\n① 主役の写真と短い見出し\n② 商品やサービスの特徴・料金\n③ 店内の雰囲気と利用方法\n④ 営業時間・アクセス\n⑤ 「'+purpose+'」につながるボタン。リンク未確認なら操作できない見本にする。','画面幅320px・390px・PCで文字の折り返しと写真の切れ方を確かめ、変更できる箇所と未確認事項を最後にまとめてください。'].join('\n\n');
 const me=val('sender','【名前】'),seen=val('noticed','【投稿で印象に残ったもの】'),offer=val('offer','【提案内容】');
 $('letter0').textContent=shop+' ご担当者さま\nはじめまして。'+me+'と申します。投稿で拝見した'+seen+'が印象に残り、初めてのお客さまに向けて、'+offer+'を考えました。よろしければ、見本をこちらにお送りしてもよいでしょうか？';
 $('letter1').textContent='こんにちは、'+me+'と申します。今、お時間よろしいでしょうか？ '+seen+'を拝見して、'+offer+'をご提案したく伺いました。ご担当の方に見本をお見せしてもよろしいですか？';
 $('letter2').textContent='ご返信ありがとうございます。こちらが'+offer+'の見本です。\n【確認用のリンク】\nまだ試作ですので、お店の雰囲気や伝えたいことと違う点があれば、ぜひお聞かせください。';
 $('letter3').textContent='ご相談ありがとうございます。今回の「'+offer+'」は、'+val('quote','【制作範囲・修正回数・税込金額】')+'を想定しています。保守・運用や追加の作業が必要な場合も、事前に内訳をお伝えします。ご希望の納品・公開時期はありますか？';
}
function addLead(){
 const div=document.createElement('div');div.className='lead';
 div.innerHTML='<h3>候補 '+num($('leads').children.length+1)+'</h3><div class="fields"><label>店名<input placeholder="店名・支店名"></label><label>参照先<input placeholder="URL・確認日"></label><label>公式サイト<select><option>未確認</option><option>見つからず</option><option>簡易ページのみ確認</option><option>あり</option><option>情報不足・保留</option></select></label><label>写真<select><option>未確認</option><option>十分にある</option><option>少ない</option></select></label><label>予約方法<select><option>未確認</option><option>わかりやすい</option><option>わかりにくい</option></select></label><label>提案の切り口<input placeholder="例　席の予約ページ"></label></div><button>このお店を選ぶ</button><p></p>';
 const [name,url,site,photo,booking,offer]=div.querySelectorAll('input,select');
 const suggest=()=>div.querySelector('p').textContent=booking.selectedIndex===2&&photo.selectedIndex===1?'写真と予約方法をまとめる提案向きです。':site.selectedIndex===0?'まずは公式サイトの有無を確認しましょう。':site.selectedIndex===3?'既存ページとSNSのつながりを確認しましょう。':'写真と、予約方法がわかるページを確認しましょう。';
 div.oninput=suggest;suggest();
 div.querySelector('button').onclick=()=>{
  if(!name.value.trim()){name.focus();toast('店名を入れてください');return}
  if((val('shop','')&&val('shop','')!==name.value.trim()||!val('shop',''))&&($('facts').value||$('source').value||$('offer').value||$('feature').value||$('noticed').value||$('quote').value||$('checks').querySelector(':checked'))&&!confirm('お店を切り替えると入力した素材・チェック・提案内容がリセットされます。続けますか？'))return;
  if(val('shop','')!==name.value.trim()){
    ['facts','facts2','exclude','feature','noticed','quote'].forEach(id=>$(id).value='');
    $('checks').querySelectorAll('input').forEach(box=>box.checked=false);
    $('source').value=url.value;$('offer').value=offer.value;
  }
  ['shop','shop2','shop3'].forEach(id=>$(id).value=name.value.trim());
  refresh();location.hash='collect';
 };
 $('leads').append(div);
}
$('add').onclick=()=>{addLead();$('leads').lastChild.querySelector('input').focus()};
$('save').onclick=()=>{
 const rows=[['店名','参照先','公式サイト','写真','予約方法','提案の切り口'],...[...document.querySelectorAll('.lead')].map(l=>[...l.querySelectorAll('input,select')].map(el=>el.value)).filter(row=>row[0].trim())];
 if(rows.length<2){toast('候補の店名を入力してください');return}
 const csv=rows.map(row=>row.map(v=>'"'+(/^[\s]*[=+@\-]/.test(v)?"'":"")+v.replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));a.download='提案先リスト.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
addLead();addLead();document.addEventListener('input',refresh);refresh();showPanel();
