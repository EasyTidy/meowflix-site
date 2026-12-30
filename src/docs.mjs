import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import {writeFileSync} from 'node:fs'
import {shell,i,attr,read,languages} from './shared.mjs'

const zhPages = [
  ['index','快速开始','rocket','入门指南','从 Emby / Jellyfin 网页投放，或直接用本地文件夹建库。选择适合你的方式，播放第一部影片。'],
  ['install','安装指南','monitor-down','入门指南','为 Windows、Linux 或 macOS 选择安装包，配置首次启动与登录自启。'],
  ['casting','网页投放','cast','使用指南','在 Emby 或 Jellyfin 网页上选片，让本机播放器接手播放。以下步骤适用于当前 main 分支的快速投放界面。'],
  ['library','媒体库与 TMDB 刮削','library-big','使用指南','把硬盘、NAS 和远程目录里的文件整理成海报墙，自动补全简介、评分与剧集信息。'],
  ['players','播放器与遥控','monitor-play','使用指南','为网页投放选择合适的外置播放器，为自带媒体库设置字幕、音轨与连播偏好。'],
  ['configuration','配置指南','sliders-horizontal','进阶使用','了解配置文件与本地数据库的分工，设置服务器、播放器、界面和自动更新。'],
  ['agent','CLI、MCP 与 AI 接入','bot','进阶使用','用命令行查询片库，连接支持 MCP 的 AI 助手，按需开放播放、串流与观影记录。'],
  ['faq','常见问题','circle-help','参考资料','从设备发现、播放器启动到元数据匹配，按遇到的现象逐项检查。'],
  ['changelog','更新日志','history','参考资料','按版本查看主要功能、修复与已知限制。下载包和发布时间以 GitHub Releases 为准。']
]
const enPages = [
  ['Quick start','Getting started','Cast from Emby or Jellyfin, or scan a folder to watch from your own library.'],
  ['Installation','Getting started','Choose a package for Windows, Linux or macOS, run MeowFlix for the first time and set it to start at login.'],
  ['Web casting','User guide','Pick a video in Emby or Jellyfin and watch it in a desktop player. These steps use Quick casting as it appears on the main branch.'],
  ['Library & TMDB','User guide','Browse movies and shows from your drives, NAS or remote folders with posters, summaries, ratings and episode details from TMDB.'],
  ['Players & controls','User guide','Compare remote controls for web casting and set up subtitles, audio tracks and continuous playback for your library.'],
  ['Configuration','Advanced','See which settings live in YAML and which live in SQLite. Configure your server, players, interface and updates.'],
  ['CLI, MCP & AI access','Advanced','Search from the command line or connect an AI assistant over MCP. Choose whether to allow playback, streaming and watch log entries.'],
  ['FAQ','Reference','Troubleshoot missing cast devices, playback problems, metadata matches and configuration errors.'],
  ['Changelog','Reference','Highlights, fixes and known limitations by version. Check GitHub Releases for downloads and publication dates.']
]
function pagesFor(en){
  return zhPages.map(([name,zhTitle,icon,zhGroup,zhDesc],n)=>{
    const [title,group,desc]=en?enPages[n]:[zhTitle,zhGroup,zhDesc]
    const route='/docs/'+(name==='index'?'':name+'/')
    const base=en?'/en':''
    return {name,title,icon,group,desc,route,path:base+route,source:base+'/docs/'+(name==='index'?'quick-start':name)+'.md'}
  })
}

const md = new MarkdownIt({html:true})
md.renderer.rules.fence = (tokens,n,options,{en})=>{
  const {content,info}=tokens[n]
  const html=hljs.getLanguage(info)?hljs.highlight(content,{language:info}).value:md.utils.escapeHtml(content)
  return `<div class="snippet"><div>${info}<button class="copy" aria-label="${en?'Copy code':'复制代码'}">${i('copy')}<span aria-live="polite">${en?'Copy':'复制'}</span></button></div><pre tabindex="0"><code>${html}</code></pre></div>`
}
md.renderer.rules.table_open=()=>'<div class="table-box"><table>'
md.renderer.rules.table_close=()=>'</table></div>'
// Repeat the column names on small screens when table rows stack.
md.renderer.rules.th_open=(tokens,n,options,env)=>{
  if(tokens[n-1].type==='tr_open')env.columns=[]
  env.columns.push(tokens[n+1].content)
  return '<th scope="col">'
}
md.renderer.rules.td_open=(tokens,n,options,env)=>{
  if(tokens[n-1].type==='tr_open')env.column=0
  return `<td data-label="${attr(env.columns[env.column++])}">`
}
md.renderer.rules.image=(tokens,n,options,{en})=>{
  const t=tokens[n],src=attr(t.attrGet('src')),alt=attr(t.content)
  return `<button data-view="${src}" data-title="${alt}" class="doc-shot" aria-label="${en?'Enlarge image':'查看大图'}"><img width="1560" height="1000" src="${src}" alt="${alt}"></button>`
}
function renderPage(page,en){
  const toc=[]
  const text=read('docs/'+(en?'en/':'')+page.name+'.md').trim()
  const headingPattern=/^## (.+?) \{([a-z0-9-]+)\}$/gm
  const markdown=`# ${page.title}\n\n${page.desc}\n\n`+text.replace(headingPattern,'## $1').replaceAll('](#',']('+page.path+'#')+'\n'
  const content=text.replace(headingPattern,(_,heading,id)=>{
    toc.push({heading,id})
    return `<h2 id="${id}"><a href="#${id}">${attr(heading)}</a></h2>`
  })
  // Enhance ordinary Markdown links only in the browser edition.
  const html=md.render(content,{en})
    .replace(/<p><a href="\/images\/demo.gif">(.+?)<\/a><\/p>/, '<button class="inline-demo" data-view="/images/demo.gif" data-title="$1">▶　$1</button>')
    .replace(/<ul>\n<li><a href="#cast">(.*?)<\/a><\/li>\n<li><a href="#local">(.*?)<\/a><\/li>\n<\/ul>/,(_,cast,local)=>{
      const choice=(id,link)=>`<a href="#${id}">${link.replace('<strong>','<b>').replace('</strong> ','</b><span>')} →</span></a>`
      return `<div class="choices">${choice('cast',cast)}${choice('local',local)}</div>`
    })
  const parts=text.split(/^## .+$/m).slice(1)
  const index=toc.map(({heading,id},n)=>({url:page.path+'#'+id,title:page.title,heading,
    body:parts[n].replace(/\]\([^)]*\)|[`*#>\[]/g,'').replace(/\s+/g,' ').trim()}))
  return {html,toc,index,markdown}
}
const sideLinks=(pages,current)=>pages.map((p,n)=>`
  ${pages[n-1]?.group!==p.group?`<strong>${p.group}</strong>`:''}
  <a href="${p.path}" ${p===current?'aria-current="page"':''}>${i(p.icon)}${p.title}</a>`).join('')
const pager=(page,prev,en)=>page?`<a href="${page.path}"><small>${prev?i('arrow-left')+(en?' Previous':' 上一页'):(en?'Next ':'下一页 ')+i('arrow-right')}</small>${page.title}</a>`:'<span></span>'

export function buildDocs(save,en){
 const base=en?'/en':'',pages=pagesFor(en),search=[]
 const docs=en?'Docs':'使用文档',catalog=en?'Contents':'文档目录',sections=en?'On this page':'本页内容'
 const find=en?'Search docs':'搜索文档',close=en?'Close':'关闭'
 pages.forEach((p,n)=>{
  const {html,toc,index,markdown}=renderPage(p,en)
  search.push(...index)
  p.markdown=markdown
  const tocLinks=toc.map(t=>`<a href="#${t.id}">${attr(t.heading)}</a>`).join('')
  const sidebar=sideLinks(pages,p)
  writeFileSync('dist'+p.source,markdown)
  if(n===0)writeFileSync('dist'+base+'/docs/index.md',markdown)
  const routes=n===0?[p.route,'/docs/quick-start/']:[p.route]
  for(const route of routes){
    const picker=languages(route,en)
    const body=`
    <div class="doc-tools"><button data-dialog="catalog">${i('panel-left')}${catalog}</button>
     <button data-dialog="search">${i('search')}${en?'Search':'搜索'}</button><button data-dialog="sections">${sections}${i('chevron-down')}</button>
    </div>
    <main class="doc-grid">
      <aside class="sidebar"><button class="find" data-dialog="search">${i('search')}${find}<kbd>Ctrl K</kbd></button>${sidebar}${picker}</aside>
      <article>
        <div class="article-tools"><div class="crumb"><a href="${base}/docs/">${i('book-open')}${docs}</a>${i('chevron-right')}${p.group}</div>
        <button class="copy-md">${i('clipboard-copy')}<span aria-live="polite">${en?'Copy as Markdown':'复制为 Markdown'}</span></button></div>
        <textarea hidden readonly id="markdown" aria-label="Markdown">${attr(markdown)}</textarea>
        <div class="article-heading ${n===0?'intro':''}"><h1>${p.title}</h1><p>${p.desc}</p></div>
        <div class="article-body">${html}</div>
        <div class="pager">${pager(pages[n-1],true,en)}${pager(pages[n+1],false,en)}</div>
      </article>
      <aside class="toc"><strong>${i('list')}${sections}</strong>${tocLinks}</aside>
    </main>
    <dialog id="catalog"><div class="caption">${catalog}${picker}<button data-close aria-label="${close}">${i('x')}</button></div><div class="sidebar">${sidebar}</div></dialog>
    <dialog id="sections"><div class="caption">${sections}<button data-close aria-label="${close}">${i('x')}</button></div><div class="toc">${tocLinks}</div></dialog>
    <dialog id="search" aria-label="${find}"><div class="caption">${i('search')}<input type="search" placeholder="${en?'Search the docs…':'搜索文档内容…'}" aria-label="${en?'Search terms':'搜索关键词'}" autofocus><button data-close aria-label="${close}">${i('x')}</button></div><div class="results" aria-live="polite"></div></dialog>`
    save(base+route,shell(p.title+' · MeowFlix '+docs,p.desc,body,route,en,p.source))
  }
 })
 writeFileSync('dist'+base+'/search.json',JSON.stringify(search))
 return pages
}
