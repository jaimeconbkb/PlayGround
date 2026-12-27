const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const state={coins:240,level:1,xp:8,served:0,style:'rustico',selectedMenu:0,speed:1,decor:0};
const foods=[
 {name:'Tostada',emoji:'🥐',cost:18,pay:24,locked:0,desc:'Clásico y crujiente'},
 {name:'Sopa casera',emoji:'🥣',cost:30,pay:42,locked:80,desc:'Caliente y reconfortante'},
 {name:'Tarta',emoji:'🥧',cost:45,pay:64,locked:140,desc:'Receta de la casa'},
 {name:'Pasta',emoji:'🍝',cost:65,pay:92,locked:220,desc:'Pasta artesanal'},
 {name:'Cazuela',emoji:'🍲',cost:85,pay:125,locked:320,desc:'Sabores del sur'},
];
const decores={
 rustico:[['Mesa rustica','🪵',20],['Maceta vieja','🪴',35],['Luz cálida','🏮',50]],
 moderno:[['Mesa minimal','◼️',80],['Planta moderna','🪴',100],['Lámpara LED','💡',130]]
};
let tables=[],customers=[];
function makeWorld(){
 const pos=[['18%', '42%'],['35%','58%'],['53%','43%'],['72%','58%'],['85%','42%']];
 $('#tables').innerHTML='';pos.forEach((p,i)=>{let t=document.createElement('div');t.className='table';t.style.left=p[0];t.style.bottom=p[1];t.dataset.i=i;t.onclick=()=>serve(i);$('#tables').append(t);tables[i]=t});
}
function spawnCustomer(){
 if(customers.filter(c=>c.alive).length>=4)return;
 let i=tables.findIndex(t=>!t.dataset.occupied);if(i<0)return;
 let t=tables[i];t.dataset.occupied='1';
 let el=document.createElement('div'), colors=['#a67a62','#d4b46b','#8eaa85','#b8a0b8'];
 el.className='customer waiting';el.style.setProperty('--shirt',colors[Math.floor(Math.random()*colors.length)]);
 el.innerHTML='<div class="hair"></div><div class="head"></div><div class="body"></div>';el.style.left=t.style.left;el.style.bottom=(parseInt(t.style.bottom)-12)+'%';
 let c={el,i,alive:true,patience:100,mood:['Local','Familia','Estudiante','Crítico'][Math.floor(Math.random()*4)],mult:[1,1.15,.9,1.35][Math.floor(Math.random()*4)]};
 $('#customers').append(el);customers.push(c);el.onclick=()=>serve(i);
 setTimeout(()=>{if(c.alive)c.patience-=20},5000);
}
function serve(i){let c=customers.find(x=>x.alive&&x.i===i);if(!c)return;
 let food=foods[state.selectedMenu];
 if(state.coins<food.cost){toast('Necesitas '+food.cost+' monedas');return}
 state.coins-=food.cost;
 let pay=Math.round(food.pay*c.mult);state.coins+=pay;state.xp+=12;state.served++;
 c.alive=false;c.el.remove();delete tables[i].dataset.occupied;tables[i].classList.add('ready');
 coinpop(tables[i],'+ '+pay);setTimeout(()=>tables[i].classList.remove('ready'),500);
 update();quest();toast(c.mood+' disfrutó el plato');
}
function coinpop(el,text){let r=el.getBoundingRect?.()||el.getBoundingClientRect();let p=document.createElement('div');p.className='coinpop';p.textContent=text;p.style.left=(el.offsetLeft+30)+'px';p.style.bottom=(parseInt(el.style.bottom)+8)+'%';$('#effects').append(p);setTimeout(()=>p.remove(),1000)}
function update(){ $('#coins').textContent=state.coins;$('#level').textContent=state.level;$('#xpbar').style.width=Math.min(state.xp,100)+'%'; if(state.xp>=100){state.xp-=100;state.level++;toast('¡Subiste al nivel '+state.level+'!')} renderMenu();renderDecor();renderUpgrades() }
function renderMenu(){ $('#menuCards').innerHTML=foods.map((f,i)=>`<div class="card"><div class="emoji">${f.emoji}</div><h3>${f.name}</h3><p>${f.desc}</p><button class="${state.coins<f.locked?'locked':''}" data-menu="${i}">${state.coins<f.locked?'🔒 '+f.locked:'Elegir · '+f.cost}</button></div>`).join(''); $$('#menuCards button').forEach(b=>b.onclick=()=>{let i=+b.dataset.menu;if(state.coins<foods[i].locked){toast('Alcanza '+foods[i].locked+' monedas');return}state.selectedMenu=i;toast(foods[i].name+' seleccionado');update()})}
function renderDecor(){ $('#decorCards').innerHTML=decores[state.style].map((d,i)=>`<div class="card ${state.style==='moderno'?'modern':''}"><div class="emoji">${d[1]}</div><h3>${d[0]}</h3><p>${state.style==='rustico'?'Estilo acogedor':'Estilo contemporáneo'}</p><button data-decor="${i}">Comprar · ${d[2]}</button></div>`).join(''); $$('#decorCards button').forEach(b=>b.onclick=()=>{let d=decores[state.style][+b.dataset.decor];if(state.coins<d[2])return toast('Monedas insuficientes');state.coins-=d[2];state.decor++;toast(d[0]+' colocado');update()})}
function renderUpgrades(){let ups=[['Servicio veloz','⏱','4%',25],['Recetas fáciles','📖','−8 coste',60],['Buen ambiente','🌿','+10% pago',90]];$('#upgradeCards').innerHTML=ups.map(u=>`<div class="card"><div class="emoji">${u[1]}</div><h3>${u[0]}</h3><p>${u[2]}</p><button data-up="${u[3]}">Mejorar · ${u[3]}</button></div>`).join('');$$('#upgradeCards button').forEach(b=>b.onclick=()=>{let c=+b.dataset.up;if(state.coins<c)return toast('Monedas insuficientes');state.coins-=c;state.speed=Math.min(state.speed+.15,2);toast('Mejora aplicada');update()})}
function quest(){let n=Math.min(state.served,3);$('#questCount').textContent=n;$('#questBar').style.width=(n/3*100)+'%';if(n>=3){$('#questTitle').textContent='Mesón alegre';$('#questText').textContent='¡Objetivo completado!'} }
function toast(t){let e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(e.timer);e.timer=setTimeout(()=>e.classList.remove('show'),1800)}
$$('.dockbtn').forEach(b=>b.onclick=()=>{$$('.dockbtn').forEach(x=>x.classList.remove('active'));b.classList.add('active');$$('.panel').forEach(p=>p.classList.remove('open'));$('#'+({menu:'menu',decor:'decor',upgrade:'upgrade'}[b.dataset.panel])+'Panel').classList.add('open')});
$$('.close').forEach(b=>b.onclick=()=>b.closest('.panel').classList.remove('open'));
$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(t=>t.classList.remove('active'));b.classList.add('active');state.style=b.dataset.style;renderDecor()});
$('#sound').onclick=e=>{e.currentTarget.textContent=e.currentTarget.textContent==='♫'?'♩':'♫'};
makeWorld();update();renderMenu();renderDecor();renderUpgrades();setInterval(spawnCustomer,2200);setTimeout(spawnCustomer,500);setTimeout(spawnCustomer,1100);
