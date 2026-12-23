'use strict';
const $=id=>document.getElementById(id);
const compact=['DOCUMENT_NO','ACCIDENT_DT','SUBUNIT','DEGREE_INJURY','TOT_EXPER','MINE_EXPER','JOB_EXPER','CLASSIFICATION','OCCUPATION','DAYS_LOST'];
const labels={DOCUMENT_NO:'Номер документа',ACCIDENT_DT:'Дата происшествия',SUBUNIT:'Участок',DEGREE_INJURY:'Степень травмы',TOT_EXPER:'Общий стаж, лет',MINE_EXPER:'Стаж на шахте, лет',JOB_EXPER:'Стаж по профессии, лет',CLASSIFICATION:'Классификация',OCCUPATION:'Профессия',DAYS_LOST:'Потерянные дни'};
const degreeLabels={'01':'Смертельный исход','02':'Стойкая утрата трудоспособности','03':'Отсутствие на работе','04':'Отсутствие и ограничение деятельности','05':'Ограничение деятельности','06':'Без отсутствия и ограничений'};
const subunitLabels={'01':'Подземные работы','02':'Поверхность подземной шахты','03':'Разрез, карьер','04':'Шнековая добыча','05':'Породный отвал','06':'Дражные работы','12':'Прочая добыча','17':'Мастерские и площадки','30':'Обогатительная фабрика','99':'Офисы на территории шахты'};
let data,rows=[],filtered=[],page=0;const fmt=new Intl.NumberFormat('ru-RU');
function display(value,field,row,full){
 if(value===''||value===null||value===undefined)return '—';
 if(field==='ACCIDENT_DT'){const m=String(value).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);return m?`${m[2]}.${m[1]}.${m[3]}`:value;}
 if(!full&&field==='DEGREE_INJURY')return degreeLabels[row[data.headers.indexOf('DEGREE_INJURY_CD')]]||value;
 if(!full&&field==='SUBUNIT')return subunitLabels[row[data.headers.indexOf('SUBUNIT_CD')]]||value;
 if(['TOT_EXPER','MINE_EXPER','JOB_EXPER'].includes(field))return Number.isFinite(Number(value))?new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(Number(value)):value;
 return String(value);
}
function render(){
 if(!data)return;
 const full=$('all-columns').checked,fields=full?data.headers:compact,indices=fields.map(f=>data.headers.indexOf(f));
 const head=document.createElement('tr');for(const text of ['№',...fields.map(f=>full?f:labels[f]||f)]){const th=document.createElement('th');th.scope='col';th.textContent=text;head.append(th);}$('head').replaceChildren(head);
 const size=Number($('page-size').value),pages=Math.max(1,Math.ceil(filtered.length/size));page=Math.min(page,pages-1);const fragment=document.createDocumentFragment();
 for(const item of filtered.slice(page*size,(page+1)*size)){
  const tr=document.createElement('tr'),index=document.createElement('td');index.textContent=String(item.index+1);tr.append(index);
  fields.forEach((field,i)=>{const td=document.createElement('td');td.textContent=display(item.row[indices[i]],field,item.row,full);if(['NARRATIVE','CLASSIFICATION','OCCUPATION','SUBUNIT','DEGREE_INJURY'].includes(field))td.className='wrap';if(field==='DEGREE_INJURY'&&item.row[data.headers.indexOf('DEGREE_INJURY_CD')]==='01')td.classList.add('fatal');tr.append(td);});fragment.append(tr);
 }
 if(!filtered.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=fields.length+1;td.className='empty';td.textContent='По заданным условиям записей нет.';tr.append(td);fragment.append(tr);}
 $('rows').replaceChildren(fragment);$('status').textContent=`Показано ${fmt.format(filtered.length)} из ${fmt.format(rows.length)} записей`;
 $('page-label').textContent=filtered.length?`Строки ${fmt.format(page*size+1)}–${fmt.format(Math.min((page+1)*size,filtered.length))}. Страница ${page+1} из ${pages}`:'Нет записей';
 $('previous').disabled=page===0;$('next').disabled=page>=pages-1;
}
function filter(){const q=$('query').value.trim().toLocaleLowerCase('ru'),degree=$('degree').value,idx=data.headers.indexOf('DEGREE_INJURY_CD');filtered=rows.filter(v=>(!degree||v.row[idx]===degree)&&(!q||v.search.includes(q)));page=0;render();}
$('query').addEventListener('input',()=>{if(data)filter();});$('degree').addEventListener('change',()=>{if(data)filter();});$('all-columns').addEventListener('change',render);$('page-size').addEventListener('change',()=>{page=0;render();});$('previous').addEventListener('click',()=>{page--;render();});$('next').addEventListener('click',()=>{page++;render();});
fetch('table-data.json').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(v=>{data=v;rows=data.rows.map((row,index)=>({row,index,search:row.join(' ').toLocaleLowerCase('ru')}));filtered=rows;render();}).catch(()=>{$('error').hidden=false;$('status').textContent='Ошибка загрузки';});
