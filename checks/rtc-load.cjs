// Run with jsdom available on NODE_PATH. No browser network or vendor traffic.
const {JSDOM}=require('jsdom'),fs=require('node:fs'),assert=require('node:assert/strict')
const web='https://workshops.shoonyadance.com'
const base=process.argv[2]||require('node:path').resolve(__dirname,'../round-trip-to-cuba')
const src=n=>fs.readFileSync(base+'/'+n+'.js','utf8')
function check(content,choice,extra='',want=false){
 const url=web+'/round-trip-to-cuba/nl/?utm_source=meta&utm_medium=paid&utm_campaign=rtc2027&utm_content='+content+'&fbclid=fake123456789'+extra
 const {window:w}=new JSDOM('<html lang="nl"><body></body></html>',{url,runScripts:'outside-only',pretendToBeVisual:true})
 const calls=[]
 w.fetch=async(...args)=>calls.push(args)
 w.Date.now=()=>Date.parse('2026-12-16T14:00:00Z')
 w.eval(src('measure'))
 const f=w.document.querySelector('iframe').contentWindow
 f.document.open();f.document.write('<main></main>');f.document.close()
 f.ResizeObserver=class{observe(){}}
 const message=(to,from,data)=>to.dispatchEvent(new to.MessageEvent('message',{origin:web,source:from,data}))
 w.postMessage=data=>message(w,f,data)
 f.postMessage=data=>message(f,w,data)
 f.eval(src('choices'))
 const inputs=f.document.querySelectorAll('input')
 assert.equal(inputs.length,2)
 inputs[0].checked=choice==='analytics'||choice==='both'
 inputs[1].checked=choice==='meta'||choice==='both'
 if(choice!=='ignore')f.document.querySelectorAll('button')[choice==='decline'?0:1].click()
 assert.equal(calls.length,+want,content+' '+choice+' '+extra)
 w.document.dispatchEvent(new w.Event('visibilitychange'))
 message(w,f,'rtc-statistics-allowed')
 assert.equal(calls.length,+want)
 if(want)assert.equal(JSON.stringify(calls),JSON.stringify([['https://portal.shoonyadance.com/api/conversions/rtc-load',{method:'POST',body:content,credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}]]))
 assert.equal(!!f.fbq,['both','meta'].includes(choice))
 w.close()
}
for(const c of ['post','reel']){
 for(const f of ['ignore','decline','empty','meta','analytics','both'])check(c,f,'',['analytics','both'].includes(f))
 check(c,'analytics','&utm_source=foo')
}
check('unknown','both')
console.log('15 RTC landing checks passed')
