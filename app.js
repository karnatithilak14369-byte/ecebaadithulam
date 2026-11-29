import B from './backend.js';
const $=s=>document.querySelector(s),e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr=n=>'₹'+Number(n).toLocaleString('en-IN'),CATS=['All','Phone','Laptop','Tablet','Camera','Audio','Gaming','Other'];
let tt;const toast=m=>{const t=$('#t');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3200)};
const friendly=x=>x&&x.message||'Something went wrong. Please try again.';
const sync=(d,er)=>{if(!d){toast(er||'Could not load listings.');return}items=d.items;revs=d.reviews;S.loaded=true;if(S.tab!=='add')render();if(S.open&&!(($('#rf [name=t]')||{}).value))openItem(S.open)};
let items=[],revs=[],me=null,S={ready:false,loaded:false,tab:'browse',q:'',mode:'all',cat:'All',auth:'up',open:null,ph:[],geo:null,cd:null};
const avg=a=>a.length?a.reduce((s,r)=>s+r.stars,0)/a.length:0;
const star=(v,n)=>v?`<span class="st">★ ${v.toFixed(1)}</span><span class="mut"> (${n} review${n>1?'s':''})</span>`:'<span class="mut">No reviews yet</span>';
const itemRev=id=>revs.filter(r=>r.itemId===id),rate=i=>{const a=itemRev(i.id).filter(r=>r.role!=='Owner');return star(avg(a),a.length)};
const ownerRev=o=>revs.filter(r=>r.role!=='Owner'&&items.find(i=>i.id===r.itemId)?.owner===o);

const authView=()=>{const up=S.auth==='up';return `<main class="auth"><h1>${up?'Create your account':'Log in'}</h1><p class="mut">Buy, rent or list pre-owned electronics in good condition. Continue with your Gmail address.</p>
<form id="af" class="f">${up?'<label>Full name<input name="n" required autocomplete="name"></label>':''}<label>Gmail address<input name="e" type="email" required placeholder="you@gmail.com" autocomplete="email"></label><label>Password<input name="p" type="password" minlength="6" required autocomplete="${up?'new-password':'current-password'}"></label><button class="p">${up?'Create account':'Log in'}</button><button type="button" data-a="g">Continue with Google</button><p id="ae" class="err" role="alert"></p></form>
<p>${up?'Already registered?':'New here?'} <button class="lk" data-a="sw">${up?'Log in':'Create an account'}</button></p></main>`};
const prices=i=>`<div class="pr"><span class="mut">New online price <s>${inr(i.orig)}</s></span>${i.mode!=='rent'?`<span>Owner’s price <b>${inr(i.price)}</b> <em class="sv">${Math.round(100-i.price/i.orig*100)}% off</em></span>`:''}${i.mode!=='buy'?`<span class="rt">Rent <b>${inr(i.rent)}</b> per day</span>`:''}</div>`;
const card=i=>`<article class="card" tabindex="0" role="button" data-a="open" data-v="${i.id}" aria-label="${e(i.name)}"><div class="im"><img src="${i.photos[0]}" alt="${e(i.name)}" loading="lazy"><span class="bd ${i.avail?'ok':'no'}">${i.avail?'Available':'Unavailable'}</span></div><div class="cb"><h3>${e(i.name)}</h3><p class="mut">${e(i.cat)}, ${e(i.cond)}, ${e(i.place)}</p>${prices(i)}<div>${rate(i)}</div></div></article>`;
function list(){const r=items.filter(i=>(S.cat==='All'||i.cat===S.cat)&&(S.mode==='all'||(S.mode==='buy'?i.mode!=='rent':i.mode!=='buy'))&&(i.name+i.cat+i.place).toLowerCase().includes(S.q.toLowerCase()));return r.length?`<div class="grid">${r.map(card).join('')}</div>`:'<p class="empty">'+(!S.loaded?'Loading listings…':items.length?'No devices match. Try another search.':'No devices have been listed yet. Be the first: open “List a device” and add yours.')+'</p>'}
const browse=()=>`<div class="bar"><input id="q" type="search" placeholder="Search laptops, phones, cameras" value="${e(S.q)}" aria-label="Search devices"><select id="md" aria-label="Show"><option value="all">Buy or rent</option><option value="buy">Buy only</option><option value="rent">Rent only</option></select></div><div class="chips">${CATS.map(c=>`<button data-a="cat" data-v="${c}" class="${S.cat===c?'on':''}">${c}</button>`).join('')}</div><div id="list">${list()}</div>`;
const addView=()=>`<h2>List a device</h2><p class="mut">Add clear photos and your prices. Buyers and renters contact you on WhatsApp.</p><form id="df" class="f wide">
<label>Device name<input name="name" required maxlength="60"></label>
<label>Category<select name="cat">${CATS.slice(1).map(c=>`<option>${c}</option>`).join('')}</select></label>
<label>Condition<select name="cond"><option>Like new</option><option selected>Good</option><option>Fair</option></select></label>
<label>Description<textarea name="desc" rows="3" required maxlength="400" placeholder="Specs, age, accessories, any marks or issues"></textarea></label>
<label>I want to<select name="mode" id="mo"><option value="both">Sell and rent</option><option value="buy">Sell only</option><option value="rent">Rent only</option></select></label>
<label>Original price online (₹)<input name="orig" type="number" min="1" required></label>
<label id="lp">Your selling price (₹)<input name="price" type="number" min="1"></label>
<label id="lr">Rent per day (₹)<input name="rent" type="number" min="1"></label>
<label>WhatsApp number with country code (required)<input name="wa" type="tel" required placeholder="919876543210"></label>
<label>Location<input name="place" id="pl" required placeholder="City, area"></label><div><button type="button" data-a="geo">Use my current location</button> <span id="gs" class="mut"></span></div>
<label>Photos (2 to 4 clear photos)<input id="ph" type="file" accept="image/*" multiple></label><div id="pv" class="th"></div>
<button class="p">Publish listing</button><p id="de" class="err" role="alert"></p></form>`;
function dash(){const my=items.filter(i=>i.owner===me.id),rv=ownerRev(me.id),mr=revs.filter(r=>items.find(i=>i.id===r.itemId)?.owner===me.id).reverse();
return `<h2>Hello, ${e(me.name)}</h2><div class="stats"><div><b>${my.length}</b>Listings</div><div><b>${my.filter(i=>i.avail).length}</b>Available</div><div><b>${rv.length?avg(rv).toFixed(1):'None yet'}</b>Trust rating (${rv.length})</div></div>
${my.length?my.map(i=>`<div class="row"><img src="${i.photos[0]}" alt=""><div><b>${e(i.name)}</b><br><span class="mut">${i.mode!=='rent'?'Sell '+inr(i.price)+' ':''}${i.mode!=='buy'?'Rent '+inr(i.rent)+' per day':''}</span><br><span class="bd ${i.avail?'ok':'no'}">${i.avail?'Available':'Unavailable'}</span></div><div class="acts"><button data-a="tog" data-v="${i.id}">Mark ${i.avail?'unavailable':'available'}</button><button data-a="open" data-v="${i.id}">View</button><button class="dg" data-a="del" data-v="${i.id}">${S.cd===i.id?'Confirm delete':'Delete'}</button></div></div>`).join(''):'<p class="empty">You haven’t listed a device yet. Use “List a device” to add one.</p>'}
<h3>Reviews on your devices</h3>${mr.length?mr.map(rvHtml).join(''):'<p class="empty">No reviews yet.</p>'}`}
const rvHtml=r=>`<div class="rv"><b>${e(r.byName)}</b> <span class="mut">${e(r.role)}</span> <span class="st">★ ${r.stars}</span><p>${e(r.text)}</p></div>`;
const shell=()=>`<nav><span class="logo">GadgetLoop</span>${[['browse','Browse'],['add','List a device'],['dash','My dashboard']].map(([a,b])=>`<button data-a="tab" data-v="${a}" class="${S.tab===a?'on':''}">${b}</button>`).join('')}<button data-a="out">Log out</button></nav><main>${S.tab==='browse'?browse():S.tab==='add'?addView():dash()}</main>`;
function render(){$('#app').innerHTML=!S.ready?'<main><p class="mut">Loading…</p></main>':me?shell():authView();if($('#md'))$('#md').value=S.mode;if($('#mo'))modeUI();if($('#pv'))prev()}
const modeUI=()=>{const m=$('#mo').value;$('#lp').hidden=m==='rent';$('#lr').hidden=m==='buy'};
const prev=()=>{$('#pv').innerHTML=S.ph.map((p,k)=>`<img src="${p}" alt="Photo ${k+1}">`).join('')};
const rentLink=(i,d)=>`https://wa.me/${i.wa}?text=`+encodeURIComponent(`Hi, I’d like to rent your ${i.name} for ${d} day(s) at ${inr(i.rent)} per day (total ${inr(i.rent*d)}), listed on GadgetLoop.`);
function openItem(id){const i=items.find(x=>x.id===id);if(!i)return;S.open=id;const mine=i.owner===me.id,rv=itemRev(id).slice().reverse(),ow=ownerRev(i.owner);
const maps=i.lat!=null?`https://www.google.com/maps?q=${i.lat},${i.lng}`:`https://www.google.com/maps/search/${encodeURIComponent(i.place)}`;
const buy=`https://wa.me/${i.wa}?text=`+encodeURIComponent(`Hi, I’m interested in buying your ${i.name} at ${inr(i.price)}, listed on GadgetLoop.`);
$('#m').innerHTML=`<div class="ov" data-a="close"><div class="md" role="dialog" aria-modal="true" aria-label="${e(i.name)}"><button data-a="close" style="float:right">Close</button>
<h2>${e(i.name)}</h2><p class="mut">${e(i.cat)}, ${e(i.cond)} condition <span class="bd ${i.avail?'ok':'no'}">${i.avail?'Available':'Unavailable'}</span></p>
<img class="big" id="big" src="${i.photos[0]}" alt="${e(i.name)}"><div class="th">${i.photos.map((p,k)=>`<img src="${p}" alt="Photo ${k+1}" data-a="ph" data-v="${k}">`).join('')}</div>
<p>${e(i.desc)}</p>${prices(i)}
<p>Listed by <b>${e(i.ownerName)}</b> ${star(avg(ow),ow.length)}<br><a href="${maps}" target="_blank" rel="noopener">${e(i.place)} (open in Maps)</a></p>
${mine?'<p class="mut">This is your listing. Manage availability in your dashboard.</p>':i.avail?`${i.mode!=='rent'?`<a class="btn p" target="_blank" rel="noopener" href="${buy}">Buy via WhatsApp</a>`:''}${i.mode!=='buy'?`<div class="rentbox"><label>Days<input id="dy" type="number" min="1" max="365" value="1"></label><b id="tot">Total ${inr(i.rent)}</b><a id="rw" class="btn p" target="_blank" rel="noopener" href="${rentLink(i,1)}">Rent via WhatsApp</a></div>`:''}`:'<p class="err">This device is unavailable right now.</p>'}
<h3>Reviews</h3>${rv.length?rv.map(rvHtml).join(''):'<p class="mut">No reviews yet.</p>'}
<form id="rf" class="f"><p class="mut">${mine?'Review a renter or buyer you dealt with. It will show as an Owner review.':'Share how it went to help others trust this owner.'}</p>
${mine?'':'<label>You were a<select name="role"><option>Renter</option><option>Buyer</option></select></label>'}
<label>Rating<select name="s"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select></label>
<label>Your review<textarea name="t" rows="2" required maxlength="300"></textarea></label><button class="p">Post review</button></form></div></div>`}
const closeM=()=>{S.open=null;$('#m').innerHTML=''};
async function auth(f){const d=new FormData(f),er=$('#ae'),bs=f.querySelectorAll('button'),up=S.auth==='up',em=String(d.get('e')||'').trim().toLowerCase();er.textContent='';
if(!/^[a-z0-9._%+-]+@gmail\.com$/.test(em)){er.textContent='Enter a valid Gmail address ending in @gmail.com.';return}
bs.forEach(b=>b.disabled=true);
try{if(up)await B.signup(String(d.get('n')).trim(),em,d.get('p'));else await B.login(em,d.get('p'))}catch(x){er.textContent=friendly(x)}bs.forEach(b=>b.disabled=false)}
async function add(f){const d=new FormData(f),m=d.get('mode'),o=+d.get('orig'),p=+d.get('price'),r=+d.get('rent'),w=String(d.get('wa')).replace(/\D/g,''),er=$('#de'),b=f.querySelector('button.p'),fail=t=>{er.textContent=t};er.textContent='';
if(S.ph.length<2)return fail('Add at least 2 clear photos of the device.');
if(m!=='rent'&&!(p>0&&p<o))return fail('Enter a selling price that is lower than the original online price.');
if(m!=='buy'&&!(r>0))return fail('Enter a daily rental rate.');
if(w.length<10||w.length>15)return fail('Enter a valid WhatsApp number with country code, digits only.');
if(S.ph.join('').length>850000)return fail('The photos are too large. Choose smaller photos.');
b.disabled=true;
try{await B.add({name:d.get('name').trim(),cat:d.get('cat'),cond:d.get('cond'),desc:d.get('desc').trim(),mode:m,orig:o,price:m==='rent'?0:p,rent:m==='buy'?0:r,wa:w,place:d.get('place').trim(),lat:S.geo?S.geo.lat:null,lng:S.geo?S.geo.lng:null,photos:S.ph});S.ph=[];S.geo=null;S.tab='dash';render();toast('Listing published')}catch(x){fail(friendly(x));b.disabled=false}}
const comp=f=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>{const im=new Image;im.onload=()=>{const k=Math.min(1,600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.65))};im.onerror=no;im.src=r.result};r.onerror=no;r.readAsDataURL(f)});

document.addEventListener('click',ev=>{const t=ev.target.closest('[data-a]');if(!t)return;const a=t.dataset.a,v=t.dataset.v;
if(a==='close'){if(t.classList.contains('ov')&&ev.target!==t)return;closeM()}
else if(a==='sw'){S.auth=S.auth==='up'?'in':'up';render()}
else if(a==='g')B.google().catch(x=>{const er=$('#ae');if(er)er.textContent=friendly(x)})
else if(a==='tab'){S.tab=v;S.cd=null;render()}
else if(a==='out')B.logout()
else if(a==='cat'){S.cat=v;render()}
else if(a==='open')openItem(v)
else if(a==='ph'){$('#big').src=t.src}
else if(a==='geo'){const g=$('#gs');g.textContent='Locating…';navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{S.geo={lat:p.coords.latitude,lng:p.coords.longitude};g.textContent='Location captured.';if(!$('#pl').value)$('#pl').value='My current location'},()=>{g.textContent='Location access was blocked. Type your area instead.'}):g.textContent='Location is not supported here. Type your area instead.'}
else if(a==='tog'){const i=items.find(x=>x.id===v);B.setAvail(v,!i.avail).catch(x=>toast(friendly(x)))}
else if(a==='del'){if(S.cd===v){S.cd=null;B.remove(v).then(()=>toast('Listing deleted')).catch(x=>toast(friendly(x)))}else{S.cd=v;render()}}});
document.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.dataset?.a==='open')openItem(ev.target.dataset.v);if(ev.key==='Escape')closeM()});
document.addEventListener('submit',ev=>{ev.preventDefault();const f=ev.target;
if(f.id==='af')auth(f);else if(f.id==='df')add(f);
else if(f.id==='rf'){const d=new FormData(f),id=S.open;B.review({itemId:id,role:items.find(x=>x.id===id).owner===me.id?'Owner':d.get('role'),stars:+d.get('s'),text:d.get('t').trim()}).then(()=>{openItem(id);toast('Review posted')}).catch(x=>toast(friendly(x)))}});
document.addEventListener('input',ev=>{const t=ev.target;
if(t.id==='q'){S.q=t.value;$('#list').innerHTML=list()}
else if(t.id==='dy'){const i=items.find(x=>x.id===S.open),d=Math.max(1,Math.min(365,+t.value||1));$('#tot').textContent='Total '+inr(i.rent*d);$('#rw').href=rentLink(i,d)}});
document.addEventListener('change',async ev=>{const t=ev.target;
if(t.id==='md'){S.mode=t.value;$('#list').innerHTML=list()}
else if(t.id==='mo')modeUI();
else if(t.id==='ph'){try{S.ph=await Promise.all([...t.files].slice(0,4).map(comp));prev()}catch{$('#de').textContent='One of those files could not be read as an image.'}}});
let stop=null;
render();
B.onAuth(u=>{S.ready=true;if(u){const first=!me||me.id!==u.id;me=u;if(first){S.tab='browse';S.loaded=false;stop&&stop();stop=B.watch(sync)}render()}else{if(me)S.auth='in';stop&&stop();stop=null;me=null;items=[];revs=[];closeM();render()}});
