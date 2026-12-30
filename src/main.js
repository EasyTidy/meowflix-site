const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const en=document.documentElement.lang==='en'
const menu = $('#menu')
// Both editions share the same section IDs.
function syncLanguageLinks(){
  const section=document.getElementById(location.hash.slice(1))
  const hash=section?.matches('article h2,main section')?location.hash:''
  for(const link of all('.languages a'))link.hash=hash
}
syncLanguageLinks()
addEventListener('hashchange',syncLanguageLinks)
function openMenu(state) {
  menu.classList.toggle('open', state)
  $('#toggle').setAttribute('aria-expanded', String(state))
}
$('#toggle').onclick = () => openMenu(!menu.classList.contains('open'))
document.addEventListener('click', e => {
  if (!e.target.closest('#toggle')) openMenu(false)
  if(e.target.matches('dialog') || e.target.closest('[data-close],dialog a')) e.target.closest('dialog').close()
})
document.addEventListener('keydown', e => {
  if(e.key==='Escape') openMenu(false)
})
const viewer=$('#viewer')
all('[data-view]').forEach(btn => btn.onclick = () => {
  const img=new Image()
  img.src=btn.dataset.view
  img.alt=btn.querySelector('img')?.alt || btn.dataset.title
  $('#viewer .media').replaceChildren(img)
  $('#viewer strong').textContent=btn.dataset.title
  viewer.showModal()
})
viewer.addEventListener('close',()=>$('#viewer .media').replaceChildren())

const slides=all('.shot')
if (slides.length) {
  const tabs=all('.switcher button')
  let current=0
  function show(n) {
    current=(n+slides.length)%slides.length
    slides.forEach((slide,j)=>{
      slide.hidden=j!==current
      tabs[j].setAttribute('aria-pressed',String(j===current))
    })
    $('.slide-info').textContent=slides[current].querySelector('img').alt
  }
  $('.prev').onclick=()=>show(current-1)
  $('.next').onclick=()=>show(current+1)
  tabs.forEach((t,n)=>t.onclick=()=>show(n))
  $('#preview').onkeydown=e=>{
    if(e.key==='ArrowLeft') show(current-1)
    if(e.key==='ArrowRight') show(current+1)
  }
  show(0)
  const items=all('#menu a[href*="#"]')
  function markNav(){
    const active=items.find(a=>{
      const r=$(a.hash).getBoundingClientRect()
      return r.top<=160 && r.bottom>160
    })||$('#menu a')
    all('#menu a').forEach(a=>a===active?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
  }
  markNav()
  addEventListener('scroll',markNav,{passive:true})
}

if ($('.doc-grid')) {
  const headings=all('article h2')
  const links=all('.toc a')
  function markHeading() {
    const threshold=$('#topbar').offsetHeight+$('.doc-tools').offsetHeight+42
    const current=headings.filter(h=>h.getBoundingClientRect().top<threshold).pop()||headings[0]
    links.forEach(a=>a.classList.toggle('current',a.hash==='#'+current.id))
  }
  markHeading()
  addEventListener('scroll',markHeading,{passive:true})
  all('.copy, .copy-md').forEach(btn=>{
    const label=btn.querySelector('span'), original=label.textContent
    const markdown=btn.matches('.copy-md')
    const source=markdown?$('#markdown'):btn.closest('.snippet').querySelector('code')
    let timer
    btn.onclick=async()=>{
      clearTimeout(timer)
      try{
        await navigator.clipboard.writeText(markdown?source.value:source.textContent)
        label.textContent=en?'Copied':'已复制'
        if(markdown)source.hidden=true
      }catch{
        if(markdown){
          source.hidden=false
          source.focus()
          source.select()
        }else getSelection().selectAllChildren(source)
        label.textContent=en?'Selected · Copy manually':'已选中，请手动复制'
      }
      timer=setTimeout(()=>label.textContent=original,2200)
    }
  })

  const input=$('#search input')
  const results=$('.results')
  let index
  function search(){
    if(!index)return
    const q=input.value.trim().toLowerCase()
    const matches=index.filter(x=>(x.title+x.heading+x.body).toLowerCase().includes(q))
    results.replaceChildren()
    if (!q || !matches.length){
      const p=document.createElement('p')
      p.textContent=en?(q?'No matches. Try a different search term.':'Try “casting”, “TMDB” or “player”'):q?'没有找到匹配内容，请尝试其他关键词。':'试试「投放」「TMDB」或「播放器」'
      results.append(p)
      return
    }
    for(const item of matches){
      const a=document.createElement('a')
      const page=document.createElement('small')
      const desc=document.createElement('p')
      a.href=item.url
      page.textContent=item.title
      const pos=item.body.toLowerCase().indexOf(q)
      desc.textContent=(pos>10?'…':'')+item.body.slice(Math.max(0,pos-10),Math.max(0,pos)+80)
      a.append(page,item.heading,desc)
      results.append(a)
    }
    results.scrollTop=0
  }
  async function showSearch(){
    $('#search').showModal()
    input.select()
    try{
      index??=await (await fetch(en?'/en/search.json':'/search.json')).json()
      search()
    }catch{results.textContent=en?'Could not load search. Refresh the page and try again.':'无法加载搜索索引，请刷新后重试。'}
  }
  input.oninput=search
  input.onkeydown=e=>{if(e.key==='Enter')results.querySelector('a')?.click()}
  all('[data-dialog]').forEach(btn=>btn.onclick=()=>btn.dataset.dialog==='search'?showSearch():$('#'+btn.dataset.dialog).showModal())
  addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('dialog[open]')){
      e.preventDefault()
      showSearch()
    }
  })
}
