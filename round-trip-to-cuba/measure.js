// Public RTC page. The iframe never receives the page URL or referrer.
(() => {
  if (location.origin !== 'https://workshops.shoonyadance.com') return
  // Ordinary visitors get no cookie box and no tracking. The portal's privacy
  // policy and registration form link here with #cookie-choice to change a choice.
  if (location.hash !== '#cookie-choice') return
  const f = document.createElement('iframe')
  f.title = document.documentElement.lang.startsWith('nl') ? 'Cookiekeuze' : 'Cookie choices'
  f.style.cssText='border:none;position:fixed;left:12px;bottom:6rem;z-index:2147483600;max-width:calc(100vw - 24px);max-height:60vh;width:390px;height:0'
  f.referrerPolicy='no-referrer'
  // This state belongs to the landing document, so reopening the consent
  // frame or navigating back from registration cannot count it twice.
  let counted=false
  function countLanding(){
    if(counted || document.visibilityState!=='visible' || window!==window.top ||
       Date.now()>=Date.parse('2027-01-21T23:00:00Z'))return
    const q=new URLSearchParams(location.search)
    if(['utm_source','utm_medium','utm_campaign','utm_content'].some(k=>q.getAll(k).length!==1))return
    if(q.get('utm_source')!=='meta'||q.get('utm_medium')!=='paid'||q.get('utm_campaign')!=='rtc2027')return
    const creative=q.get('utm_content')
    if(creative!=='post'&&creative!=='reel')return
    if(!document.cookie.split('; ').some(c=>/^sd_rtc_v2=a(m)?[.][a-f0-9]{32}$/.test(c))||
       document.cookie.split('; ').some(c=>c.startsWith('sd_rtc_blocked=')))return
    counted=true
    fetch('https://portal.shoonyadance.com/api/conversions/rtc-load',{
      method:'POST',body:creative,credentials:'omit',referrerPolicy:'no-referrer',keepalive:true
    }).catch(()=>{})
  }
  document.addEventListener('visibilitychange',countLanding)
  const send=data=>f.contentWindow?.postMessage(data,location.origin)
  addEventListener('message',e=>{
    if(e.origin!==location.origin||e.source!==f.contentWindow)return
    if(e.data==='measure-ready'){
      const params=new URLSearchParams(location.search)
      const tags={}
      for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','fbclid']) tags[k]=params.get(k)
      send({kind:'rtc',event:'ViewContent',nl:document.documentElement.lang.startsWith('nl'),tags,open:location.hash==='#cookie-choice'})
    }else if(e.data==='rtc-statistics-allowed'){
      countLanding()
    }else if(Number.isInteger(e.data?.height)){
      f.style.height=Math.min(550,Math.max(45,e.data.height))+'px'
      f.style.width=e.data.height<80?'165px':'390px'
    }
  })
  f.src='/round-trip-to-cuba/events.html'
  document.body.append(f)
  document.addEventListener('click',e=>{
    const href=e.target.closest?.('a[href]')?.href
    if(href?.split(/[?#]/)[0]==='https://portal.shoonyadance.com/register/event/round-trip-to-cuba')
      send({kind:'rtc',event:'RegisterClick'})
  },true)
})()
