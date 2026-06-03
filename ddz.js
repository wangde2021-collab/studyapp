// ===== DOU DI ZHU =====
var ddz={state:'menu',hands:[[],[],[]],board:[[],[],[]],current:0,lastPlay:null,passCount:0,selected:new Set(),message:'',bottomCards:[]};

function createDeck(){
  var deck=[],suits=['S','H','C','D'],ranks=['3','4','5','6','7','8','9','10','J','Q','K','A','2'],display=['3','4','5','6','7','8','9','10','J','Q','K','A','2','小王','大王'];
  var symbols={'S':'\u2660','H':'\u2665','C':'\u2663','D':'\u2666'};
  var values=[3,4,5,6,7,8,9,10,11,12,13,14,15,16,17];
  for(var i=0;i<13;i++)deck.push({suit:suits[i],rank:ranks[i],value:values[i],display:symbols[suits[i]]+ranks[i],color:suits[i]==='H'||suits[i]==='D'});
  deck.push({suit:'',rank:'小王',value:16,display:'Joker',color:false,isJoker:true});
  deck.push({suit:'',rank:'大王',value:17,display:'JOKER',color:true,isJoker:true});
  return deck;
}

function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}

function sortHand(h){return h.slice().sort(function(a,b){return a.value-b.value})}

function getCardType(cards){
  var v=cards.map(function(c){return c.value}).sort(function(a,b){return a-b});
  var n=v.length;
  if(n===2&&v[0]===16&&v[1]===17)return{type:'rocket',label:'\u706B\u7BB1',max:v[1]};
  if(n===4&&v[0]===v[3])return{type:'bomb',label:'\u5F39\u5F39',max:v[0]};
  if(n===1)return{type:'single',label:'\u5355\u5F20',max:v[0]};
  if(n===2&&v[0]===v[1])return{type:'pair',label:'\u5BF9\u5B50',max:v[0]};
  if(n===3&&v[0]===v[2])return{type:'triple',label:'\u4E09\u5F20',max:v[0]};
  if(n===4){if(v[0]===v[2])return{type:'triple+1',label:'\u4E09\u5E26\u4E00',max:v[0]};if(v[1]===v[3])return{type:'triple+1',label:'\u4E09\u5E26\u4E00',max:v[1]}}
  if(n===5){if(v[0]===v[2])return{type:'triple+2',label:'\u4E09\u5E26\u4E8C',max:v[0]};if(v[1]===v[3])return{type:'triple+2',max:v[1]};if(v[2]===v[4])return{type:'triple+2',max:v[2]}}
  return{type:'invalid',label:'\u65E0\u6548',max:0};
}

function canBeat(newCards,last){
  var nt=getCardType(newCards);
  if(!last||last.type==='pass')return{valid:true,type:nt};
  if(nt.type==='rocket')return{valid:true,type:nt};
  if(nt.type==='bomb'&&last.type!=='bomb'&&last.type!=='rocket')return{valid:true,type:nt};
  if(nt.type===last.type&&newCards.length===last.cards.length&&nt.max>last.max)return{valid:true,type:nt};
  return{valid:false};
}

function aiPlay(hand,last){
  var sorted=sortHand(hand);
  if(!last||last.type==='pass'){return{cards:[sorted[0]],pass:false}}
  if(last.type==='single'){var b=sorted.find(function(c){return c.value>last.max});return b?{cards:[b],pass:false}:{cards:[],pass:true}}
  if(last.type==='pair'){var pairs={};sorted.forEach(function(c){if(!pairs[c.value])pairs[c.value]=[];pairs[c.value].push(c)});var p=Object.keys(pairs).filter(function(k){return pairs[k].length>=2&&+k>last.max});if(p.length>0)return{cards:pairs[p[0]].slice(0,2),pass:false};return{cards:[],pass:true}}
  if(last.type!=='bomb'&&last.type!=='rocket'){var counts={};sorted.forEach(function(c){if(!counts[c.value])counts[c.value]=0;counts[c.value]++});var bomb=Object.keys(counts).filter(function(k){return counts[k]>=4&&+k>last.max});if(bomb.length>0)return{cards:sorted.filter(function(c){return c.value===+bomb[0]}).slice(0,4),pass:false}}
  return{cards:[],pass:true};
}function startDDZ(){
  var deck=shuffle(createDeck());
  ddz.bottomCards=deck.splice(0,3);
  var hands=[[],[],[]];
  var idx=0;
  while(idx<deck.length){hands[idx%3].push(deck[idx]);idx++}
  ddz.hands=[sortHand(hands[0]),sortHand(hands[1]),sortHand(hands[2])];
  ddz.board=[[],[],[]];
  ddz.current=Math.floor(Math.random()*3);
  ddz.lastPlay=null;ddz.passCount=0;ddz.selected=new Set();ddz.message='\u6E38\u620F\u5F00\u59CB\uFF01';
  ddz.state='playing';
  renderDDZ();
}

function ddzPlay(){
  var cards=[];
  ddz.selected.forEach(function(i){cards.push(ddz.hands[0][i])});
  if(!cards.length){ddz.message='\u8BF7\u9009\u62E9\u8981\u51FA\u7684\u724C';renderDDZ();return}
  var result=canBeat(cards,ddz.lastPlay);
  if(!result.valid){ddz.message='\u51FA\u4E0D\u4E86\uFF01\u9700\u8981\u66F4\u5927\u7684\u724C';renderDDZ();return}
  var hand=ddz.hands[0];
  var toRemove=new Set(cards.map(function(c){return c.value}));
  var removed=[];
  for(var i=0;i<hand.length;i++){if(toRemove.has(hand[i].value)&&!removed.includes(i)){toRemove.delete(hand[i].value);removed.push(i)}}
  removed.sort(function(a,b){return b-a}).forEach(function(i){hand.splice(i,1)});
  ddz.hands[0]=sortHand(hand);
  ddz.board[0]=cards;
  ddz.selected=new Set();
  ddz.lastPlay={cards:cards,type:result.type,max:result.max};
  ddz.passCount=0;
  ddz.message='';
  if(hand.length===0){
    DB.lianzhuang++;saveDB();
    ddz.message='\u{1F389}\u4F60\u8D62\u4E86\uFF01\u8FDE\u8D62\uFF1A'+DB.lianzhuang;
    renderDDZ();
    setTimeout(function(){ddz.state='result';renderDDZ()},1500);
    return;
  }
  aiTurn(1);
}

function ddzPass(){
  ddz.passCount++;
  ddz.message='\u4F60\u4E0D\u51FA';
  ddz.selected=new Set();
  if(ddz.passCount>=2){ddz.lastPlay=null;ddz.passCount=0;ddz.message='\u4E0A\u5BB6\u90FD\u4E0D\u51FA\uFF0C\u91CD\u65B0\u51FA\u724C'}
  else{aiTurn(1)}
  renderDDZ();
}

function aiTurn(player){
  var hand=ddz.hands[player];
  setTimeout(function(){
    var result=aiPlay(hand,ddz.lastPlay);
    if(result.pass){
      ddz.passCount++;
      ddz.message='\u73A9\u5BB6'+player+' \u4E0D\u51FA';
      if(ddz.passCount>=2){ddz.lastPlay=null;ddz.passCount=0;ddz.message='\u5927\u5BB6\u90FD\u4E0D\u51FA\uFF0C\u91CD\u65B0\u51FA\u724C'}
    } else {
      ddz.board[player]=result.cards;
      var t=getCardType(result.cards);
      ddz.lastPlay={cards:result.cards,type:t.type,max:t.max};
      ddz.message='\u73A9\u5BB6'+player+' \u51FA\u4E86 '+t.label;
    }
    renderDDZ();
  },800);
}

function toggleDDZCard(index){
  var s=new Set(ddz.selected);
  s.has(index)?s.delete(index):s.add(index);
  ddz.selected=s;
  renderDDZ();
}

function renderDDZ(){
  var gc=document.getElementById('game-content');if(!gc)return;
  if(ddz.state==='menu'){
    gc.innerHTML='<div class="ddz-menu"><div class="ddz-mc"><div class="ddz-me">\u{0093}\u{008F}</div><div class="ddz-mt">\u5355\u673A\u6597\u5730\u4E3B</div><div class="ddz-ms">\u7ECF\u5178\u626E\u514B\uFF0C\u5FEB\u4E50\u52A0\u5907</div><button class="ddz-pb" onclick="startDDZ();renderDDZ()">\u5F00\u59CB\u6E38\u620F</button>'+(DB.lianzhuang>0?'<div style="color:#E74C3C;margin-top:12px;font-weight:600">\u{0094}\u{00A7}\u{00A7}\u{00A7} '+DB.lianzhuang+' \u5C40</div>':'')+'</div></div>';
    return;
  }
  if(ddz.state==='result'){
    gc.innerHTML='<div class="ddz-menu"><div class="ddz-mc"><div class="result-emoji">\u{0093}\u{008F}</div><div class="result-title">\u606D\u559C\u83B7\u80DC\uFF01</div><div class="rbtns"><button class="ddz-pb" onclick="startDDZ();renderDDZ()">\u518D\u6765\u4E00\u5C40</button><button class="ddz-pb" style="background:#95A5A6" onclick="ddz.state=\''+ddz.state+'\'\u0026\u0026(ddz.state=\'menu\');renderDDZ()">\u8FD4\u56DE\u83DC\u5355</button></div></div></div>';
    return;
  }
  // Playing
  var h='<div class="ddz-container">';
  h+='<div class="ddz-header"><div class="ddz-title">\u{0093}\u{008F} \u6597\u5730\u4E3B</div><div class="ddz-back" onclick="ddz.state=\'menu\';renderDDZ()">\u8FD4\u56DE</div></div>';
  var isMyTurn=ddz.current===0;
  h+='<div class="ddz-msg">'+(isMyTurn?'\u{009F}\u{0093} \u4F60\u7684\u56DE\u5408':'\u23F3 \u73A9\u5BB6'+ddz.current+' \u601D\u8003\u4E2D...')+'</div>';
  // Bottom cards
  h+='<div class="ddz-bc"><span class="ddz-bl">\u5E95\u724C</span>';
  ddz.bottomCards.forEach(function(c){h+='<span class="ddz-bcc" style="'+(c.color?'color:#E74C3C':'')+'">'+c.display+'</span>'});
  h+='</div>';
  // Opponents
  h+='<div class="ddz-opps">';
  for(var i=1;i<=2;i++){
    h+='<div class="ddz-opp"><div class="ddz-av" style="background:'+(i===1?'#FF6B6B':'#4ECDC4')+'">AI</div>';
    h+='<div class="ddz-cl">'+ddz.hands[i].length+' \u5F20</div>';
    if(ddz.board[i].length){h+='<div class="ddz-pc">';ddz.board[i].forEach(function(c){h+='<div class="ddz-pcc">'+c.display+'</div>'});h+='</div>'}
    h+='</div>';
  }
  h+='</div>';
  // Own played cards
  if(ddz.board[0].length){h+='<div class="ddz-board"><div class="ddz-pc">';ddz.board[0].forEach(function(c){h+='<div class="ddz-pcc">'+c.display+'</div>'});h+='</div></div>'}
  // Actions
  h+='<div class="ddz-actions">';
  if(isMyTurn){
    h+='<button class="ddz-ab ddz-play" onclick="ddzPlay()">\u51FA\u724C ('+ddz.selected.size+')</button>';
    if(ddz.lastPlay&&ddz.passCount>0){h+='<button class="ddz-ab ddz-pass" onclick="ddzPass()">\u4E0D\u51FA</button>'}
  } else {
    h+='<div style="color:#A8E6CF">\u7B49\u5F85\u4E2D...</div>';
  }
  h+='</div>';
  // Hand
  h+='<div class="ddz-hc"><div class="ddz-hand">';
  ddz.hands[0].forEach(function(c,i){
    var sel=ddz.selected.has(i)?' sel':'';
    var red=c.color?' red':'';
    var big=c.value>=16?' big':'';
    h+='<div class="ddz-card'+sel+red+big+'" onclick="toggleDDZCard('+i+')">'+c.display+'</div>';
  });
  h+='</div></div></div>';
  gc.innerHTML=h;
}