(() => {
 const web='https://workshops.shoonyadance.com',portal='https://portal.shoonyadance.com'
 if(location.origin!==web||parent===window||location.search||location.hash)return
 const ui=document.querySelector('main'),pixel='1166075032499925',ga='G-QDG44K01JR'
 let kind,origin,first,nl,prefix,initialized=false
 const read=k=>document.cookie.split('; ').find(x=>x.startsWith(prefix+k+'='))?.split('=')[1]||''
 function write(k,v){
   document.cookie=prefix+k+'='+v+'; Max-Age='+(v?2592000:0)+'; Domain=shoonyadance.com; Path=/; Secure; SameSite=Lax'
 }
 const choice=()=>/^(a|m|am)\.[a-f0-9]{32}$/.exec(read('v2'))?.[1]||''
 const number=()=>crypto.getRandomValues(new Uint32Array(1))[0]
 const say=(en,du)=>nl?du:en
 const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;return b}
 function compact(){ui.replaceChildren(button(say('Cookie choices','Cookiekeuze'),open))}
 function open(){
   const box=document.createElement('aside')
   const scope=kind==='rtc'?'Round Trip to Cuba':say('weekly classes','weeklessen')
   const text=document.createElement('p')
   text.textContent=say('Optional measurement for '+scope+' including registration. Book either way. Change your choice anytime.','Optionele meting voor '+scope+', ook bij inschrijving. Je kan altijd inschrijven en je keuze wijzigen.')
   const options={}
   box.append(text)
   for(const [key,label] of [['a',say('Google Analytics and Shoonya campaign statistics','Google Analytics en campagnestatistieken van Shoonya')],['m',say('Meta advertising (Pixel and server)','Meta-advertenties (Pixel en server)')]]){
     const l=document.createElement('label'),i=document.createElement('input')
     i.type='checkbox';i.checked=choice().includes(key);options[key]=i;l.append(i,' '+label);box.append(l)
   }
   const details=document.createElement('details'),summary=document.createElement('summary')
   summary.textContent=say('Data and retention','Gegevens en bewaartermijn')
   const link=document.createElement('a');link.href=portal+'/privacy-policy';link.target='_blank';link.rel='noreferrer'
   link.textContent=say('Privacy and contact','Privacy en contact')
   details.append(summary,say('Selected providers receive IP and browser information, identifiers, activity and paid amounts. Meta can match ads to your account. Processing outside the EEA is possible. No form fields or card details. Shoonya stores your choice and booking attribution for 30 days, server matching data up to 24 hours. Declining stops future measurement. ','Gekozen diensten ontvangen IP- en browsergegevens, identificatoren, activiteit en betaalde bedragen. Meta kan advertenties aan je account koppelen. Verwerking buiten de EER is mogelijk. Geen formuliervelden of kaartgegevens. Shoonya bewaart keuze en boekingstoewijzing 30 dagen en servergegevens voor matching maximaal 24 uur. Weigeren stopt toekomstige meting. '),link)
   const actions=document.createElement('div');actions.className='actions'
   actions.append(button(say('Decline','Weigeren'),()=>decide('')))
   if(kind==='rtc')actions.append(button(say('Accept all','Alles aanvaarden'),()=>decide('am')))
   actions.append(button(say('Save choices','Keuze bewaren'),()=>decide((options.a.checked?'a':'')+(options.m.checked?'m':''))))
   box.append(details,actions)
   ui.replaceChildren(box)
 }
 async function decide(flags){
   const old=choice()
   if(old===flags&&old&&!read("blocked")){compact();return}
   if(old){
     write('blocked','1')
     for(const k of ['_fbp','_fbc'])document.cookie=k+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'
     for(const k of ['_ga','_ga_QDG44K01JR'])document.cookie='sd'+kind+'_'+k+'=; Max-Age=0; Path=/; Domain=shoonyadance.com; Secure; SameSite=Lax'
     window.fbq?.('consent','revoke')
     window['ga-disable-'+ga]=true
     try{
       const res=await fetch(portal+'/api/conversions/withdraw?kind='+kind,{method:'POST',credentials:'include',signal:AbortSignal.timeout(4000)})
       if(!res.ok)throw Error()
     }catch{
       ui.replaceChildren(button(say('Retry withdrawal','Intrekken opnieuw proberen'),()=>decide(flags)))
       write('blocked','1')
       return
     }
   }
   for(const k of ['blocked','fbp','fbc','source','medium','campaign','content'])write(k,'')
   write('v2',flags?flags+'.'+crypto.randomUUID().replaceAll('-',''):'no')
   if(old){location.reload();return}
   compact();track(first)
 }
 function script(url){const s=document.createElement('script');s.async=true;s.src=url;document.head.append(s)}
 const tags={source:/^(meta|instagram|facebook|ig|fb|newsletter|teacher|qr|google|partner|shoonya)$/,medium:/^(paid|paid_social|social|email|organic|referral|print|qr|cpc)$/,campaign:/^(rtc2027|spring2027|weekly2027|open-door-2027)$/,content:/^(r[1-9]|story|bio|post|carousel|reel|desk|renewal|beginners|clip[1-9])$/}
 function track(data){
   const flags=choice()
   if(!flags||read('blocked'))return
   const {event,receipt,value}=data
   if(origin===web&&kind==='rtc'&&event==='ViewContent'&&flags.includes('a'))
     parent.postMessage('rtc-statistics-allowed',web)
   if(event==='Purchase'){
     if(!/^[a-f0-9]{32}$/.test(receipt)||!Number.isFinite(value)||value<=0)return
     const key='sd-paid-'+receipt
     for(const k of Object.keys(localStorage))if(k.startsWith('sd-paid-')&&Number(localStorage[k])<Date.now())localStorage.removeItem(k)
     if(Number(localStorage[key])>Date.now())return
     localStorage[key]=String(Date.now()+86400000)
   }
   const item=kind==='rtc'?'rtc2027':'weekly'
   if(!initialized){
     initialized=true
     if(flags.includes('m')){
       if(!read('fbp'))write('fbp','fb.1.'+Date.now()+'.'+number())
       const click=data.tags?.fbclid
       if(click&&/^[A-Za-z0-9_-]{10,500}$/.test(click))write('fbc','fb.1.'+Date.now()+'.'+click)
       for(const k of ['fbp','fbc'])if(read(k))document.cookie='_'+k+'='+read(k)+'; Max-Age=2592000; Path=/; Secure; SameSite=Lax'
       const fbq=function(){if(fbq.callMethod)fbq.callMethod.apply(fbq,arguments);else fbq.queue.push(arguments)}
       fbq.queue=[];fbq.push=fbq;fbq.loaded=true;fbq.version='2.0';window.fbq=window._fbq=fbq
       fbq('set','autoConfig',false,pixel);fbq('init',pixel)
       script('https://connect.facebook.net/en_US/fbevents.js')
     }
     if(flags.includes('a')){
       window.dataLayer=[];window.gtag=function(){window.dataLayer.push(arguments)}
       const config={cookie_prefix:'sd'+kind,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:2592000,cookie_update:false,page_location:origin+(origin===web?'/round-trip-to-cuba/':kind==='rtc'?'/register/event/round-trip-to-cuba':'/register'),page_referrer:''}
       if(tags.source.test(data.tags?.utm_source))for(const [k,p] of Object.entries(tags))write(k,p.test(data.tags?.['utm_'+k])?data.tags['utm_'+k]:'')
       for(const [k,p] of Object.entries(tags))if(p.test(read(k)))config['campaign_'+(k==='campaign'?'name':k)]=read(k)
       window.gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'})
       window.gtag('js',new Date());window.gtag('config',ga,config)
       script('https://www.googletagmanager.com/gtag/js?id='+ga)
     }
   }
   const sale=event==='Purchase'?{currency:'EUR',value}:{}
   if(flags.includes('m')&&window.fbq){
     if(event==='ViewContent')window.fbq('trackSingle',pixel,'PageView')
     window.fbq(event==='RegisterClick'?'trackSingleCustom':'trackSingle',pixel,event,{content_ids:[item],content_name:kind==='rtc'?'Round Trip to Cuba':'Weekly classes',...sale},...(receipt?[{eventID:receipt}]:[]))
   }
   if(flags.includes('a')&&window.gtag){
     const name={ViewContent:'page_view',RegisterClick:'register_click',InitiateCheckout:'begin_checkout',Purchase:'purchase'}[event]
     window.gtag('event',name,{...sale,...(receipt?{transaction_id:receipt}:{}),items:[{item_id:item,quantity:1,...(receipt?{price:value}:{})}]})
   }
 }
 addEventListener('pageshow',()=>{if(kind&&initialized&&(!choice()||read('blocked')))location.reload()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&kind&&initialized&&(!choice()||read('blocked')))location.reload()})
 new ResizeObserver(()=>{if(origin)parent.postMessage({height:Math.ceil(ui.getBoundingClientRect().height)+4},origin)}).observe(ui)
 addEventListener('message',e=>{
   if(e.source!==parent||![portal,web].includes(e.origin))return
   const d=e.data||{}
   if(!['weekly','rtc'].includes(d.kind)||kind&&kind!==d.kind)return
   if(!(e.origin===web?['ViewContent','RegisterClick']:['ViewContent','InitiateCheckout','Purchase']).includes(d.event))return
   if(!kind){
     first=d;kind=d.kind;origin=e.origin;nl=d.nl;prefix='sd_'+kind+'_';document.documentElement.lang=nl?'nl':'en'
     if(d.event==='ViewContent'){
       if(d.open||read('blocked')||(!choice()&&read('v2')!=='no'))open();else compact()
     }
   }
   track(d)
 })
 parent.postMessage('measure-ready','*')
})()
