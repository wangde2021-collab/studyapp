var DB={courses:[],plans:[],sessions:[],totalTime:0,lianzhuang:0,timer:{running:false,seconds:0,course:'',interval:null},editCourseId:null,editPlanId:null};
function saveDB(){try{localStorage.setItem('sa_c',JSON.stringify(DB.courses));localStorage.setItem('sa_p',JSON.stringify(DB.plans));localStorage.setItem('sa_s',JSON.stringify(DB.sessions));localStorage.setItem('sa_t',DB.totalTime);localStorage.setItem('sa_l',DB.lianzhuang)}catch(e){}}
function loadDB(){try{DB.courses=JSON.parse(localStorage.getItem('sa_c')||'[]');DB.plans=JSON.parse(localStorage.getItem('sa_p')||'[]');DB.sessions=JSON.parse(localStorage.getItem('sa_s')||'[]');DB.totalTime=parseInt(localStorage.getItem('sa_t')||'0');DB.lianzhuang=parseInt(localStorage.getItem('sa_l')||'0')}catch(e){}}
loadDB();
var curPage='timer';
var COLORS=['#4A90D9','#E74C3C','#2ECC71','#F39C12','#9B59B6','#1ABC9C','#E67E22','#3498DB','#E91E63','#00BCD4'];
var REC_LABELS={none:'不重复',daily:'每天',weekly:'每周',monthly:'每月'};
var DAY_NAMES=['','周一','周二','周三','周四','周五','周六','周日'];
var PERIODS=[{l:'第1节',s:'08:00',e:'09:40'},{l:'第2节',s:'10:00',e:'11:40'},{l:'第3节',s:'14:00',e:'15:40'},{l:'第4节',s:'16:00',e:'17:40'},{l:'第5节',s:'19:00',e:'20:40'}];
var DAY_NAMES_SHORT=['一','二','三','四','五','六','日'];// NAVIGATION
function navigate(page){
  document.querySelectorAll('.page').forEach(function(p){p.classList.remove('active')});
  document.querySelectorAll('.nav-item').forEach(function(n){n.classList.remove('active')});
  var el=document.getElementById('page-'+page);
  if(el)el.classList.add('active');
  var nav=document.querySelector('[data-page="'+page+'"]');
  if(nav)nav.classList.add('active');
  curPage=page;
  if(page==='timer')renderTimer();
  else if(page==='schedule')renderSchedule();
  else if(page==='plans')renderPlans();
  else if(page==='game')renderDDZ();
}

function fmtTime(s){var h=Math.floor(s/3600),m=Math.floor((s%3600)/60),sec=s%60;return h>0?h+':'+(m<10?'0':'')+m+':'+(sec<10?'0':'')+sec:(m<10?'0':'')+m+':'+(sec<10?'0':'')+sec}

// TIMER
function renderTimer(){
  var d=DB,now=new Date(),today=now.toISOString().split('T')[0];
  var todaySec=0;
  d.sessions.forEach(function(s){if(new Date(s.id).toISOString().split('T')[0]===today)todaySec+=s.duration});
  var display=d.timer.running?d.timer.seconds:todaySec;
  var tv=document.getElementById('timer-val');
  if(tv)tv.textContent=fmtTime(display);
  var tc=document.getElementById('timer-course');
  if(tc)tc.textContent=d.timer.running?'\u{1F4D6} '+d.timer.course:'';
  var wrap=document.getElementById('timer-wrap');
  if(wrap){if(d.timer.running)wrap.classList.add('timer-running');else wrap.classList.remove('timer-running')}
  document.getElementById('timer-btn').textContent=d.timer.running?'停止':(d.timer.seconds>0?'继续':'开始计时');
  document.getElementById('timer-extra-btns').style.display=d.timer.running?'flex':'none';

  // today courses
  var todayDay=(now.getDay()+6)%7;
  var tc2=d.courses.filter(function(c){
    if(c.recurring==='daily')return true;
    if(c.recurring==='weekly'){var d2=c.weekday||(now.getDay()+1)%7;return d2===todayDay}
    return c.weekday===todayDay;
  });
  tc2.sort(function(a,b){return a.startTime.localeCompare(b.startTime)});
  var h='';
  if(tc2.length===0)h='<div class="empty">今日没有课程</div>';
  else tc2.forEach(function(c){
    h+='<div class="card" style="border-left:4px solid '+c.color+';padding:12px">'+c.name;
    h+='<br><span style="color:#999;font-size:12px">'+(c.teacher||'')+(c.room?' \u{00B7} '+c.room:'')+' | '+c.startTime+'-'+c.endTime+'</span>';
    h+='</div>';
  });
  var el=document.getElementById('today-courses');if(el)el.innerHTML=h;

  // sessions
  h='';
  if(d.sessions.length===0)h='<div class="empty">暂无记录</div>';
  else d.sessions.slice(0,5).forEach(function(s){
    h+='<div class="si"><div><div class="snc">'+s.course+'</div><div class="stime">'+s.startTime+'</div></div>';
    h+='<div class="sd">'+Math.floor(s.duration/60)+'分钟</div></div>';
  });
  el=document.getElementById('sessions-list');if(el)el.innerHTML=h;
}

function startTimer(){
  if(!DB.timer.running){
    if(!DB.timer.course){
      var c=prompt('请输入课程名称：','');
      if(!c)return;
      DB.timer.course=c;
    }
    DB.timer.running=true;
    DB.timer.seconds=0;
    DB.timer.interval=setInterval(renderTimer,1000);
    renderTimer();
  } else { stopTimer() }
}

function resetTimer(){clearInterval(DB.timer.interval);DB.timer={running:false,seconds:0,course:'',interval:null};renderTimer()}

function stopTimer(){
  clearInterval(DB.timer.interval);
  if(DB.timer.seconds>0){
    DB.sessions.unshift({id:Date.now(),course:DB.timer.course,startTime:new Date(Date.now()-DB.timer.seconds*1000).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}),duration:DB.timer.seconds});
    DB.totalTime+=DB.timer.seconds;
    saveDB();
  }
  DB.timer={running:false,seconds:0,course:'',interval:null};
  renderTimer();
}// SCHEDULE
function renderSchedule(){
  var courses=DB.courses;
  var days=['一','二','三','四','五','六','日'];
  var today=(new Date().getDay()+6)%7;
  var h='<table class="schedule-table"><tr><th>节次</th>';
  days.forEach(function(d,i){h+='<th'+(i===today?' class="today"':'')+'>周'+d+'</th>'});
  h+='</tr>';
  PERIODS.forEach(function(p){
    h+='<tr><td><strong>'+p.l+'</strong><br><span style="font-size:10px;color:#999">'+p.s+'-'+p.e+'</span></td>';
    for(var di=0;di<7;di++){
      var cs=courses.filter(function(c){
        if(c.recurring==='daily')return true;
        if(c.recurring==='weekly')return c.weekday===di+1;
        return c.weekday===di+1;
      });
      // Simplified: just show all courses for that day
      var dayCs=courses.filter(function(c){
        if(c.recurring==='daily')return true;
        if(c.recurring==='weekly')return c.weekday===di+1;
        return c.weekday===di+1;
      });
      if(dayCs.length){
        h+='<td>';
        dayCs.forEach(function(c){h+='<div class="scell" style="border-left-color:'+c.color+'"><div class="sn">'+c.name+'</div>'+(c.room?'<div>'+c.room+'</div>':'')+(c.startTime?'<div>'+c.startTime+'</div>':'')+'</div>'});
        h+='</td>';
      } else h+='<td></td>';
    }
    h+='</tr>';
  });
  h+='</table>';
  var el=document.getElementById('schedule-grid');if(el)el.innerHTML=h;

  // course list
  h='';
  if(courses.length===0)h='<div class="empty">暂无课程</div>';
  else courses.forEach(function(c){
    var dn=DAY_NAMES[c.weekday]||'';
    h+='<div class="card" style="display:flex;align-items:center;gap:10px">';
    h+='<div style="width:4px;height:30px;background:'+c.color+';border-radius:2px"></div>';
    h+='<div style="flex:1"><div style="font-weight:600">'+c.name+'</div>';
    h+='<div style="font-size:12px;color:#999">'+dn+' '+c.startTime+'-'+c.endTime+(c.teacher?' \u{00B7} '+c.teacher:'')+(c.room?' \u{00B7} '+c.room:'')+'</div></div>';
    h+='<button style="background:#FFE8E8;color:#E74C3C;border:none;border-radius:50%;width:28px;height:28px;cursor:pointer;font-size:14px" onclick="deleteCourse('+c.id+')">\u2715</button>';
    h+='</div>';
  });
  el=document.getElementById('courses-list');if(el)el.innerHTML=h;
}

function deleteCourse(id){
  if(!confirm('删除此课程？'))return;
  DB.courses=DB.courses.filter(function(c){return c.id!==id});saveDB();renderSchedule();
}

// COURSE MODAL
function showCourseModal(id){
  var m=document.getElementById('course-modal');
  if(!m)return;
  m.classList.add('show');
  // Build weekday buttons
  var wh='';
  for(var i=1;i<=7;i++){wh+='<div class="wbtn'+(i===3?' act':'')+'" onclick="toggleWeekday(this,'+i+')">周'+DAY_NAMES[i].replace('\u5468','')+'</div>'}
  document.getElementById('weekday-select').innerHTML=wh;
  // Color buttons
  var ch='';
  COLORS.forEach(function(c){ch+='<div style="width:28px;height:28px;border-radius:50%;background:'+c+';cursor:pointer;border:2px solid transparent" onclick="pickColor(this,\''+c+'\')" data-c="'+c+'"></div>'});
  document.getElementById('color-select').innerHTML=ch;
  pickColor(document.querySelector('[data-c="'+COLORS[0]+'"]'),COLORS[0]);
  document.getElementById('p-date').value=new Date().toISOString().split('T')[0];
  // Clear inputs
  document.getElementById('c-name').value='';
  document.getElementById('c-teacher').value='';
  document.getElementById('c-room').value='';
  document.getElementById('c-start').value='08:00';
  document.getElementById('c-end').value='09:40';
  DB.editCourseId=id||null;
  if(id){var c=DB.courses.find(function(x){return x.id===id});if(c){document.getElementById('c-name').value=c.name;document.getElementById('c-teacher').value=c.teacher||'';document.getElementById('c-room').value=c.room||'';document.getElementById('c-start').value=c.startTime;document.getElementById('c-end').value=c.endTime;document.getElementById('c-recurring').value=c.recurring||'none';var wb=document.querySelectorAll('#weekday-select .wbtn');wb.forEach(function(b){var n=parseInt(b.getAttribute('onclick').match(/\d+/)[0]);if(c.weekday===n)b.classList.add('act');else b.classList.remove('act')});pickColor(document.querySelector('[data-c="'+c.color+'"]'),c.color)}}
}

function toggleWeekday(el,num){el.classList.toggle('act')}
function pickColor(el,color){document.querySelectorAll('#color-select div').forEach(function(d){d.style.borderColor='transparent'});el.style.borderColor='#333'}

function saveCourse(){
  var name=document.getElementById('c-name').value.trim();
  if(!name){alert('请输入课程名称');return}
  var teacher=document.getElementById('c-teacher').value.trim();
  var room=document.getElementById('c-room').value.trim();
  var startTime=document.getElementById('c-start').value;
  var endTime=document.getElementById('c-end').value;
  var recurring=document.getElementById('c-recurring').value;
  var weekdays=[];
  document.querySelectorAll('#weekday-select .wbtn.act').forEach(function(b){weekdays.push(parseInt(b.getAttribute('onclick').match(/\d+/)[0]))});
  var color='#4A90D9';
  var sel=document.querySelector('#color-select div[style*="border-color: rgb(51, 51, 51)"], #color-select div[style*="border-color:#333"]');
  if(sel)color=sel.getAttribute('data-c')||'#4A90D9';

  if(DB.editCourseId){
    var c=DB.courses.find(function(x){return x.id===DB.editCourseId});
    if(c){c.name=name;c.teacher=teacher;c.room=room;c.startTime=startTime;c.endTime=endTime;c.weekday=weekdays[0]||1;c.recurring=recurring;c.color=color}
  } else {
    DB.courses.push({id:Date.now(),name:name,teacher:teacher,room:room,startTime:startTime,endTime:endTime,weekday:weekdays[0]||1,recurring:recurring,color:color});
  }
  saveDB();closeModal('course-modal');renderSchedule();
}// Close modals on overlay click
document.addEventListener('click',function(e){
  if(e.target.classList.contains('modal-overlay'))e.target.classList.remove('show');
});

// INIT
renderTimer();
