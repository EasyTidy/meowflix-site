import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {mkdirSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
import MarkdownIt from 'markdown-it'

const root='http://127.0.0.1:4175'
const out='../preview/'
mkdirSync(out,{recursive:true})
const slugs=['quick-start','install','casting','library','players','configuration','agent','faq','changelog']
const paths=['/','/docs/',...slugs.map(s=>'/docs/'+s+'/')]
const locales=['','/en']
const capture={'/':'home','/docs/':'docs','/docs/library/':'library','/docs/configuration/':'configuration','/docs/agent/':'agent','/docs/install/':'install'}
const links=new Set(),targets=new Set(),errors=[],sources=new Map(),sections=new Map()
const md=new MarkdownIt()
const server=spawn('python3',['-m','http.server','4175','--bind','127.0.0.1','--directory','dist'],{stdio:'ignore'})
let browser
async function fetchText(path){
  const r=await fetch(root+path)
  assert.equal(r.status,200,path)
  targets.add(root+path)
  return r.text()
}
async function checkMarkdown(path){
  const text=await fetchText(path)
  assert.match(text,/^# .+/)
  assert.doesNotMatch(text,/<(?:button|a |div|span|html)|^## .* \{[a-z0-9-]+\}$/m,path)
  for(const block of md.parse(text,{}))for(const child of block.children||[]){
    const url=child.attrGet('href')||child.attrGet('src')
    if(url?.startsWith('/'))links.add(root+url)
  }
  return text
}
async function checkSources(){
  const directory=await checkMarkdown('/llms.txt'),full=await checkMarkdown('/llms-full.txt')
  for(const base of locales){
    for(const path of ['/','/docs/'])assert(directory.includes(']('+base+path+')'))
    for(const file of ['/index.md',...slugs.map(s=>'/docs/'+s+'.md')]){
      const url=base+file
      const source=await checkMarkdown(url)
      assert(directory.includes(']('+url+')'),url+' missing in directory')
      assert(full.includes(source.trim()),url+' missing in full text')
      sources.set(url,source)
    }
    assert.equal(await checkMarkdown(base+'/docs/index.md'),sources.get(base+'/docs/quick-start.md'))
    const index=JSON.parse(await fetchText(base+'/search.json'))
    for(const row of index){
      assert(row.url.startsWith(base+'/docs/'))
      links.add(root+row.url)
    }
    assert.equal(new Set(index.map(row=>row.title)).size,slugs.length)
  }
  console.log('Bilingual directory, full text, Markdown and search indexes OK')
}
async function checkPage(page,base,path,width,device){
  const url=root+base+path,en=!!base,docs=path!=='/'
  const r=await page.goto(url)
  assert.equal(r.status(),200,url)
  await page.evaluate(()=>document.fonts.ready)
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  const info=await page.evaluate(()=>({
    images:[...document.images].filter(img=>!img.naturalWidth).map(img=>img.src),
    overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
    tables:[...document.querySelectorAll('.table-box')].map(t=>t.scrollWidth-t.clientWidth),
    ids:Array.from(document.querySelectorAll('[id]'),el=>el.id),
    paths:Array.from(document.querySelectorAll('a,link[href],img,script[src],[data-view]'),el=>el.href||el.src||new URL(el.dataset.view,location.href).href).filter(h=>h.startsWith(location.origin)),
    nav:document.querySelectorAll('.doc-grid .sidebar > a').length,
    pickers:[...document.querySelectorAll('.languages')].map(el=>[...el.querySelectorAll('a')].map(a=>[a.pathname,a.hasAttribute('aria-current')])),
    lang:document.documentElement.lang,title:document.title,desc:document.querySelector('meta[name=description]').content,
    md:document.querySelector('link[rel=alternate][type="text/markdown"]').getAttribute('href'),
    text:document.querySelector('#markdown')?.value,
    titleText:document.querySelector('h1').textContent,
    sections:[...document.querySelectorAll('article h2')].map(el=>el.id)
  }))
  if(info.images.length||info.overflow||info.tables.some(t=>t>0))errors.push({url,width,images:info.images,overflow:info.overflow,tables:info.tables})
  assert.equal(info.lang,en?'en':'zh-CN')
  assert.equal(/\p{Script=Han}/u.test(info.title),!en)
  assert.equal(/\p{Script=Han}/u.test(info.desc),!en)
  assert(info.desc.length>20&&info.title.includes('MeowFlix'))
  assert.equal(info.pickers.length,docs?4:2)
  for(const picker of info.pickers)assert.deepEqual(picker,[[path,!en],['/en'+path,en]])
  const file=docs?(path==='/docs/'?'/docs/quick-start.md':path.slice(0,-1)+'.md'):'/index.md'
  assert.equal(info.md,base+file)
  const source=sources.get(info.md)
  assert(source.startsWith('# '+info.titleText))
  if(docs){
    assert.equal(info.nav,slugs.length)
    assert.equal(info.text,source)
    assert.equal(info.sections.length,source.match(/^## /gm).length)
    if(en)assert.deepEqual(info.sections,sections.get(path))
    else sections.set(path,info.sections)
  }
  targets.add(url)
  for(const id of info.ids)targets.add(url+'#'+id)
  for(const h of info.paths)links.add(h)
  if(device&&capture[path]){
    await wait(350)
    const name=out+(en?'en-':'')+capture[path]+'-'+device
    await page.screenshot({path:name+'.png'})
    if(['/','/docs/configuration/','/docs/library/'].includes(path))await page.screenshot({path:name+'-full.png',fullPage:true})
  }
  if(device&&docs){
    await page.click('.copy-md')
    await checkCopied(page,'.copy-md',en)
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),source,url)
  }
}
async function checkCopied(page,selector,en){
  await page.waitForFunction(([selector,expected])=>document.querySelector(selector+' span').textContent===expected,[selector,en?'Copied':'已复制'],{timeout:2500})
}
async function interactions(page,base,device){
  const mobile=device==='mobile',en=!!base,prefix=en?'en-':''
  const click=async selector=>{
    await page.locator(selector).first().click({timeout:4500})
    await page.waitForLoadState('load')
    await page.evaluate(()=>document.fonts.ready)
  }
  const href=path=>'[href="'+base+path+'"]'
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto(root+base+'/')
  assert.equal(await page.locator('.wall>div').first().evaluate(el=>getComputedStyle(el).animationName),'drift')
  await click('.demo')
  await page.waitForFunction(()=>document.querySelector('#viewer img')?.naturalWidth===640)
  await page.keyboard.press('Escape')
  await click('.next')
  assert.equal(await page.locator('.shot:visible img').getAttribute('src'),'/images/tv.jpg')
  await click('.shot:visible')
  assert.equal(await page.locator('#viewer img').getAttribute('src'),'/images/tv.jpg')
  await click('#viewer [data-close]')
  await click('.switcher button:last-child')
  await click('.prev')
  assert.equal(await page.locator('.shot:visible img').getAttribute('src'),'/images/search.jpg')
  await page.emulateMedia({reducedMotion:'reduce'})
  assert.equal(await page.locator('.wall>div').first().evaluate(el=>getComputedStyle(el).animationName),'none')
  if(mobile)await click('#toggle')
  await click('#menu a'+href('/docs/'))
  if(mobile)await click('[data-dialog="catalog"]')
  await click((mobile?'#catalog':'.doc-grid')+' .sidebar a'+href('/docs/configuration/'))
  await click('.copy')
  await checkCopied(page,'.copy',en)
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await page.locator('.snippet code').first().textContent())
  if(mobile)await click('[data-dialog="sections"]')
  await click((mobile?'#sections':'.doc-grid')+' .toc a[href="#server"]')
  await wait(100)
  const offset=await page.locator('#server').evaluate(el=>el.getBoundingClientRect().top)
  assert(offset>(mobile?107:75)&&offset<180,'anchor offset '+offset)
  await page.screenshot({path:out+prefix+'code-'+device+'.png'})
  await click('.pager a:last-child')
  assert.equal(page.url(),root+base+'/docs/agent/')
  await click('[data-dialog="search"]:visible')
  await page.fill('#search input','TMDB')
  await click('.results a'+href('/docs/library/#tmdb'))
  assert.equal(page.url(),root+base+'/docs/library/#tmdb')
  await click('header .languages a:not([aria-current])')
  assert.equal(page.url(),root+(en?'':'/en')+'/docs/library/#tmdb')
  if(mobile)await click('[data-dialog="catalog"]')
  await click((mobile?'#catalog':'.sidebar')+' .languages a:not([aria-current])')
  assert.equal(page.url(),root+base+'/docs/library/#tmdb')
  await click('footer .languages a:not([aria-current])')
  assert.equal(page.url(),root+(en?'':'/en')+'/docs/library/#tmdb')
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await click('.copy-md')
  const selected=await page.locator('#markdown').evaluate(el=>el.value.slice(el.selectionStart,el.selectionEnd))
  assert.equal(selected,sources.get((en?'':'/en')+'/docs/library.md'))
  assert(await page.locator('#markdown').isVisible())
  console.log('Interactions OK',en?'en':'zh',device)
}
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true})
  await wait(300)
  assert.equal(server.exitCode,null,'preview server could not start')
  await checkSources()
  for(const [width,height,device] of [[1440,900,'desktop'],[390,844,'mobile'],[320,720],[768,900],[920,800],[1024,800]]){
    const page=await browser.newPage({viewport:{width,height},permissions:['clipboard-read','clipboard-write']})
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
    page.on('response',r=>{if(!r.ok()&&r.status()!==304)errors.push([r.status(),r.url()])})
    page.on('requestfailed',r=>errors.push([r.url(),r.failure()]))
    for(const base of locales)for(const path of paths)await checkPage(page,base,path,width,device)
    if(device)for(const base of locales)await interactions(page,base,device)
    console.log('Pages checked',paths.length*locales.length,width,height)
    await page.close()
  }
  for(const url of links){
    if(!targets.has(url)&&!url.includes('#')&&/\.\w+$/.test(url)){
      const r=await fetch(url,{method:'HEAD'})
      if(r.ok)targets.add(url)
    }
  }
  const missing=[...links].filter(l=>!targets.has(l))
  console.log('Internal URL and fragment targets:',links.size,'missing:',missing)
  assert.deepEqual(missing,[])
  assert.deepEqual(errors,[])
  console.log('No broken images, document overflow, request or runtime errors.')
} finally {
  await browser?.close()
  server.kill()
}
