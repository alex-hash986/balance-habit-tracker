'use strict';
const $ = id => document.getElementById(id);
const icons = {
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.3Q12 12 12 14M12 17h.01',
 left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',plus:'M12 4v16M4 12h16',
 save:'M21 11v7a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h10M8 11l4 4 10-11',
 water:'M12 2C9 7 5 10 5 15a7 7 0 0 0 14 0c0-5-4-8-7-13ZM8 15q0 3 3 4',
 steps:'M14 5a2 2 0 1 1 4 0 2 2 0 1 1-4 0ZM5 12l3-4 5 1 3 4h4M13 9l-3 6 5 2 1 5M10 15l-3 5H3',
 stretch:'M10 4a2 2 0 1 1 4 0 2 2 0 1 1-4 0ZM3 4q9 12 18 0M12 10v5M5 22l7-7 7 7',
 leaf:'M5 19Q-2 5 21 3Q21 24 5 19ZM3 22l12-12',
 check:'M5 12l5 5 9-10',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7'
};
function svg(key){
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(key==='check'?2.7:1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon));
const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const months='янв фев мар апр май июн июл авг сен окт ноя дек'.split(' ');
const key='balance.week.v1';
const defaultList=['Пить воду','Пройти 8 000 шагов','Сделать растяжку'].map((name,i)=>({name,icon:['water','steps','stretch'][i],bits:0}));
let weeks={};
function unavailable(){
 $('warning').hidden=false;
 $('storage').textContent='Сохранение недоступно';
}
try{weeks=JSON.parse(localStorage.getItem(key))||{}}catch{unavailable()}
function shift(d,n){
 return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
}
function monday(){
 const d=new Date();
 return shift(d,-((d.getDay()+6)%7));
}
const dateKey=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
let start,rows;
function openWeek(date){
 start=date;
 const id=dateKey(start);
 const earlier=Object.keys(weeks).filter(k=>k<id).sort().pop();
 rows=weeks[id]??(weeks[earlier]??defaultList).map(r=>({...r,bits:0}));
 render();
}
function save(){
 weeks[dateKey(start)]=rows;
 try{localStorage.setItem(key,JSON.stringify(weeks))}catch{unavailable()}
 progress();
}
function progress(){
 const total=rows.length*7;
 const done=rows.reduce((sum,r)=>sum+days.filter((_,i)=>r.bits&(1<<i)).length,0);
 const value=total?Math.round(done*100/total):0;
 $('percent').textContent=value+'%';
 $('count').textContent='Выполнено '+done+' из '+total;
 $('fill').style.width=value+'%';
}
function element(parent,cls,label='',tag='div'){
 const node=document.createElement(tag);
 node.className=cls;
 node.textContent=label;
 parent.append(node);
 return node;
}
function button(parent,cls,label,icon,action){
 const b=element(parent,cls,'','button');
 b.setAttribute('aria-label',label);
 element(b,'','','i').innerHTML=svg(icon);
 b.onclick=action;
 return b;
}
function render(){
 const end=shift(start,6);
 const part=d=>d.getDate()+' '+months[d.getMonth()];
 $('range').textContent=(start.getMonth()===end.getMonth()?start.getDate():part(start)+(start.getFullYear()!==end.getFullYear()?' '+start.getFullYear():''))+' — '+part(end)+' '+end.getFullYear();
 const grid=$('grid');
 grid.replaceChildren();
 const head=element(grid,'row head');
 element(head,'name','Привычка');
 const dates=days.map((_,i)=>shift(start,i));
 const highlight=d=>dateKey(d)===dateKey(new Date())?' today':'';
 dates.forEach((d,i)=>element(element(head,'day'+highlight(d),days[i]),'',d.getDate(),'b'));
 rows.forEach((r,index)=>{
  const line=element(grid,'row');
  const name=element(line,'name');
  element(name,r.icon,'','i').innerHTML=svg(r.icon);
  element(name,'',r.name,'span');
  dates.forEach((d,i)=>{
   const bit=1<<i;
   const b=button(element(line,highlight(d)),'tick',r.name+', '+days[i]+' '+part(d),'check',()=>{
    r.bits^=bit;
    update();
    save();
   });
   function update(){b.setAttribute('aria-pressed',Boolean(r.bits&bit))}
   update();
  });
  button(element(line,'del'),'remove','Удалить «'+r.name+'»','trash',()=>show('delete',index));
 });
 if(!rows.length)element(grid,'empty','Добавьте первую привычку на эту неделю.','p');
 progress();
}
function show(mode,index){
 const adding=mode==='add', deleting=mode==='delete';
 const input=$('habit');
 input.hidden=!adding;
 input.required=adding;
 input.value='';
 input.setCustomValidity('');
 $('caption').textContent=adding?'Новая привычка':deleting?'Удалить привычку?':'Как пользоваться';
 $('detail').textContent=adding?'Введите название ежедневной привычки.':deleting?
 '«'+rows[index].name+'» и её отметки за выбранную неделю будут удалены.':
 'Нажмите на ячейку под нужным днём. Повторное нажатие снимает отметку.\n\nПроцент равен числу отметок, делённому на число всех заданий за семь дней.\n\nСтрелки переключают недели. Нажмите на даты, чтобы вернуться к текущей неделе.\n\nНовая неделя берёт список из ближайшей предыдущей сохранённой недели. После первого изменения у недели свой список.\n\nДанные хранятся только в этом браузере.';
 $('cancel').hidden=!(adding||deleting);
 $('cancel').style.display=$('cancel').hidden?'none':'';
 $('ok').className=deleting?'danger':'';
 $('ok').textContent=adding?'Добавить':deleting?'Удалить':'Понятно';
 $('form').onsubmit=e=>{
  e.preventDefault();
  if(adding){
   const name=input.value.trim();
   if(!name||rows.some(r=>r.name.toLowerCase()===name.toLowerCase())){
    input.setCustomValidity(name?'Такая привычка уже есть':'Введите название');
    input.reportValidity();return;
   }
   rows.push({name,icon:'leaf',bits:0});
  }else if(deleting)rows.splice(index,1);
  $('modal').close();
  if(adding||deleting){save();render()}
 };
 $('modal').showModal();
 if(adding)input.focus();
}
$('habit').oninput=e=>e.target.setCustomValidity('');
$('cancel').onclick=()=>$('modal').close();
$('guide').onclick=()=>show('help');
$('add').onclick=()=>show('add');
$('prev').onclick=()=>openWeek(shift(start,-7));
$('next').onclick=()=>openWeek(shift(start,7));
$('range').onclick=()=>openWeek(monday());
openWeek(monday());