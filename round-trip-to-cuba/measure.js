(() => {
  if (location.origin !== 'https://workshops.shoonyadance.com') return
  const nl = document.documentElement.lang.startsWith('nl')
  const target = 'https://portal.shoonyadance.com/register/event/round-trip-to-cuba'
  const key = 'rtc_meta_v1'
  const choice = () => document.cookie.split('; ').find(c => c.startsWith(key+'='))?.split('=')[1]
  const ui = document.createElement('aside')
  ui.style.cssText = 'position:fixed;z-index:2147483600;bottom:6rem;left:12px;max-width:min(390px,calc(100vw - 24px));max-height:65vh;overflow:auto;background:#23172f;color:white;border-radius:12px;font:15px/1.45 system-ui;box-shadow:0 3px 22px #0004'
  const button = (label,fn) => {
    const b=document.createElement('button')
    b.type='button'; b.textContent=label; b.onclick=fn
    b.style.cssText='border:none;background:#f6edff;color:#271338;padding:10px 13px;margin:5px;border-radius:8px;cursor:pointer;font:600 14px system-ui'
    ui.append(b)
  }
  let frame, ready=false, queue=[]
  function send(event) {
    if(choice()!=='yes') return
    // Keep only the Meta click identifier on the workshop host, never the referrer or full URL.
    if (event==='ViewContent') {
      const click=new URLSearchParams(location.search).get('fbclid')
      const old=document.cookie.split('; ').find(c=>c.startsWith('_fbc='))
      if (click && /^[a-zA-Z0-9_-]{10,500}$/.test(click) && !old?.endsWith('.'+click))
        document.cookie='_fbc=fb.2.'+Date.now()+'.'+click+'; Max-Age=2592000; Path=/; Secure; SameSite=Lax'
    }
    if(!frame){
      frame=document.createElement('iframe')
      frame.hidden=true; frame.referrerPolicy='no-referrer'
      frame.src='/round-trip-to-cuba/events.html'
      document.body.append(frame)
    }
    if(!ready) queue.push(event)
    else frame.contentWindow.postMessage({event},location.origin)
  }
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin||e.source!==frame?.contentWindow||e.data!=='rtc-ready')return
    ready=true; queue.splice(0).forEach(send)
  })
  function compact(){
    ui.replaceChildren()
    button(nl?'Cookiekeuze':'Cookie choices',open)
  }
  function decide(allow){
    document.cookie=key+'='+(allow?'yes':'no')+'; Max-Age=2592000; Path=/; Domain=shoonyadance.com; Secure; SameSite=Lax'
    if(allow && choice()==='yes') send('ViewContent')
    else {
      try {for(const k of Object.keys(localStorage))if(k.startsWith('rtc-purchase-'))localStorage.removeItem(k)}catch{}
      frame?.remove();frame=null;ready=false;queue=[]
      for(const name of ['_fbp','_fbc']) for(const domain of ['','; Domain=workshops.shoonyadance.com','; Domain=shoonyadance.com'])
        document.cookie=name+'=; Max-Age=0; Path=/; Secure'+domain
    }
    if(location.hash==='#cookie-choice') history.replaceState(null,'',location.pathname+location.search)
    compact()
  }
  function open(){
    const p=document.createElement('p')
    p.style.cssText='color:white;margin:14px;font:inherit'
    p.textContent=nl?'Mag Shoonya met Meta-advertentiecookies meten of je deze pagina bekijkt, doorklikt, de betaling start of boekt? Meta ontvangt onder andere je browsergegevens, IP-adres, advertentie-ID’s en bij aankoop het bedrag. We bewaren je keuze 30 dagen. Je kan ze altijd aanpassen. Inschrijven kan ook zonder toestemming.':'May Shoonya use Meta advertising cookies to measure page views, registration clicks, checkout starts and bookings? Meta receives browser information, IP address, advertising identifiers and the purchase amount. We remember your choice for 30 days. Change it anytime. You can book either way.'
    const details=document.createElement('details')
    const summary=document.createElement('summary')
    summary.style.cursor='pointer'
    summary.textContent=nl?'Welke gegevens en hoelang?':'What data and for how long?'
    details.append(summary,nl?'Shoonya Dance vzw en Meta Platforms Ireland meten met je toestemming welke advertenties werken. Deze keuze geldt voor dit evenement, ook op het inschrijfportaal. Meta kan activiteit aan je account koppelen en gegevens buiten de EER verwerken. De cookie rtc_meta_v1 bewaart je keuze 30 dagen. _fbp herkent je browser tot 90 dagen en _fbc bewaart de advertentieklik tot 90 dagen. Shoonya gebruikt gedurende 30 dagen een gepseudonimiseerde boekingscode om dubbeltellingen te voorkomen. We sturen geen namen, e-mailadressen of betaalgegevens uit het formulier. Trek toestemming in via Cookiekeuze en Weigeren. Dat stopt toekomstige meting.':'With your consent, Shoonya Dance vzw and Meta Platforms Ireland measure ad performance for this event, including registration on our portal. Meta may match activity to your account and process data outside the EEA. The rtc_meta_v1 cookie stores your choice for 30 days. _fbp identifies the browser for up to 90 days and _fbc identifies an ad click for up to 90 days. Shoonya uses a pseudonymous receipt code for 30 days to avoid double counting. We do not send names, email addresses or card details from the form. To stop future measurement, select Cookie choices and Decline.')
    const privacy=document.createElement('a')
    privacy.href='https://portal.shoonyadance.com/privacy-policy';privacy.target='_blank';privacy.rel='noreferrer';privacy.style.color='white'
    privacy.textContent=nl?'Privacy en contact bij Shoonya':'Shoonya privacy and contact'
    details.append(' ',privacy)
    const link=document.createElement('a')
    link.href='https://www.facebook.com/privacy/policy/';link.textContent=nl?'Privacy bij Meta':'Meta privacy';link.style.color='white';link.target='_blank';link.rel='noreferrer'
    details.append(' · ',link);p.append(details);ui.replaceChildren(p)
    button(nl?'Weigeren':'Decline',()=>decide(false))
    button(nl?'Toestaan':'Allow',()=>decide(true))
  }
  // A choice made in another tab must also stop the already open page.
  const sync=()=>{
    if(choice()!=='yes' && frame){frame.remove();frame=null;ready=false;queue=[]}
  }
  window.addEventListener('pageshow',sync)
  document.addEventListener('visibilitychange',sync)
  document.body.append(ui)
  if(location.hash==='#cookie-choice'||!['yes','no'].includes(choice()))open()
  else {compact();send('ViewContent')}
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[href]')
    if(a && a.href.split(/[?#]/)[0]===target) send('RegisterClick')
  },true)
})()
