import {i,shell,github,download} from './shared.mjs'
const zhScreens = [
 ['home','媒体库首页','首页推荐、类型筛选与继续观看'],
 ['tv','剧集海报墙','按添加时间浏览剧集海报'],
 ['detail','剧集详情','查看简介、评分与分季剧集列表'],
 ['search','搜索筛选','按影片、剧集或演职人员筛选结果'],
 ['settings','应用设置','管理媒体库、播放偏好与服务器连接']
]
const zhFeatures=[
 ['cast','网页投放','从 Emby 或 Jellyfin 网页直接唤起本机播放器，无需浏览器脚本，也无需改动服务器。','casting'],
 ['library-big','多来源媒体库','把本地目录、WebDAV、OpenList 和 SMB 中的影片放进同一个片库，按类型浏览、搜索和续播。','library'],
 ['scan-line','TMDB 自动刮削','识别中文片名、年份与季集编号，自动匹配简介、评分和海报，支持导出 NFO 文件。','library/#tmdb'],
 ['clapperboard','内置播放器','切换字幕、音轨和章节，跳过片头片尾。开启影院模式，还能在正片前看预告和花絮。','players/#builtin'],
 ['shield-check','私密媒体库','用密码或 Windows Hello 解锁。锁定后隐藏私密影片，AI 助手始终无法访问这些条目。','library/#privacy'],
 ['sparkles','AI 助手接入','通过 MCP 或 CLI 让 AI 助手查找和推荐影片，控制播放，或按需生成限时串流链接。','agent']
]
const posters=[[9,5,6,19],[1,12,17,2],[16,3,10,8],[0,7,11,13],[15,5,1,18],[9,6,2,14],[20,16,0,4]]
export const wall = `<div class="wall" aria-hidden="true">${posters.map(col=>`<div>${col.map(n=>`<img src="/images/p${n}.webp" width="150" height="226" alt="">`).join('')}</div>`).join('')}</div>`
const enScreens=[
 ['home','Home','Recommendations, genres and Continue Watching'],
 ['tv','TV shows','Browse series by date added'],
 ['detail','Details','Ratings, summaries, seasons and episodes'],
 ['search','Search','Filter by movie, series or cast and crew'],
 ['settings','Settings','Libraries, playback and server connections']
]
const enFeatures=[
 ['cast','Web casting','Choose Play On in Emby or Jellyfin to open a local player. No browser scripts or server changes required.','casting'],
 ['library-big','One library, many sources','Browse local folders, WebDAV, OpenList and SMB shares together. Filter by genre, search and pick up where you left off.','library'],
 ['scan-line','TMDB metadata','Match titles, years and episode numbers, including Chinese filenames. Fetch posters, ratings and summaries, then export NFO files.','library/#tmdb'],
 ['clapperboard','Built-in player','Switch subtitles, audio tracks and chapters. Skip intros and credits, or turn on cinema mode for trailers before a movie.','players/#builtin'],
 ['shield-check','Private library','Unlock hidden titles with a password or Windows Hello. Private items stay out of AI results even when unlocked.','library/#privacy'],
 ['sparkles','AI assistants','Use MCP or the CLI to find a movie, get recommendations, control playback or request a short-lived streaming link.','agent']
]
const title=(label,heading)=>`<div class="heading"><span>${label}</span><h2>${heading}</h2></div>`
const systems=[['windows','Windows'],['apple','macOS'],['linux','Linux']]
export function home(en){
  const base=en?'/en':''
  const docs=base+'/docs/'
  const screens=en?enScreens:zhScreens, features=en?enFeatures:zhFeatures
  const tagline=en?'Your personal media center':'喵影 · 你的私人影视中心'
  const description=en?'Play movies from Emby or Jellyfin in your favorite desktop player, or build your own library with TMDB artwork, a built-in player and optional AI access.':'在 Emby / Jellyfin 网页选片，用本机播放器播放。MeowFlix 支持多来源媒体库、TMDB 刮削、内置播放器与 AI 接入。'
  const lead=en?'Pick a title in Emby or Jellyfin and play it on your PC.\nOr build your own library with posters and episode guides.':'在 Emby / Jellyfin 网页选片，用本机播放器播放。\n也能自建媒体库，自动匹配海报、简介与剧集信息。'
  const paths=en?[
    ['Cast from the web','Already have a server? Choose Play On in the web client and select your computer. With mpv, you can control playback from the browser and sync progress to the server.','casting',[['globe','Emby / Jellyfin'],['cast','MeowFlix'],['monitor-play','External player']]],
    ['Build your own library','Scan a folder or network share, then pick a poster to start watching. Choose the built-in player or an external one. MeowFlix saves your spot locally.','library',[['folder-open','Media sources'],['library-big','Scan & match'],['circle-play','Play locally']]]
  ]:[
    ['从网页投放','已有媒体服务器？在网页点「播放到」，选择本机设备。使用 mpv 时，还可以在网页遥控并同步进度。','casting',[['globe','Emby / Jellyfin'],['cast','MeowFlix'],['monitor-play','外置播放器']]],
    ['用自带媒体库','直接添加文件夹或远程来源，扫描后从海报墙选片。用内置或外置播放器观看，本机单独保存进度。','library',[['folder-open','媒体来源'],['library-big','扫描与刮削'],['circle-play','本机播放']]]
  ]
  const steps=en?[
    ['Install MeowFlix','Download the desktop app for your system and install an external player. We recommend mpv.'],
    ['Connect your server','Open Quick casting, select your Emby or Jellyfin server, sign in and click Enable casting.'],
    ['Choose your computer','Sign in to the web client with the same account. Click Play On and select the device shown in Quick casting.']
  ]:[
    ['安装应用','下载适合你系统的桌面版，再安装一个外置播放器，推荐 mpv。'],
    ['连接服务器','打开「快速投放」，选择 Emby 或 Jellyfin 服务器，登录并开启投放。'],
    ['选择本机播放','在网页用同一账号登录，点「播放到」，选中引导里显示的设备即可开播。']
  ]
  const players=[['mpv',en?'Full control and progress sync':'完整遥控，支持进度回传'],['VLC',en?'Pause, seek, volume and tracks':'暂停、快进、音量与音轨'],['MPC-HC',en?'Requires the web interface':'需启用 Web 界面'],['PotPlayer',en?'Start and stop only':'仅启动和停止']]
  const platformInfo=en?'Windows and Linux builds are available for x64 and ARM64. The universal macOS installer supports Intel and Apple silicon.':'Windows 和 Linux 支持 x64 与 ARM64，macOS 提供 Intel 与 Apple 芯片通用安装包。'
  const platforms = `<div class="platforms">${systems.map(([icon,label])=>`<a href="${docs}install/#${label.toLowerCase()}">${i(icon)}${label}</a>`).join('')}</div>`
  const pathCard=([heading,info,url,flow])=>`<a class="panel path" href="${docs}${url}/"><h3>${heading}${i('arrow-up-right')}</h3><p>${info}</p><div class="flow">${flow.map(([icon,label])=>`<span>${i(icon)}${label}</span>`).join('<b>'+i('arrow-right')+'</b>')}</div></a>`
  const featureLink=url=>docs+url+(url.includes('#')?'':'/')
  const get=en?'Download MeowFlix':'下载 MeowFlix', guide=en?'Read the docs':'阅读使用文档', faq=en?'FAQ':'常见问题'
  const updates=en?"What's new":'查看更新',demo=en?'Web casting demo':'网页投放演示'
  const headings=en?['Playback and library tools','Two ways to watch','Inside MeowFlix','Platforms and players','Cast in three steps']:['核心特性','两种方式，随心开播','界面预览','平台与播放器','三步开始投放']
  const html=shell('MeowFlix · '+tagline,description,`
<main>
<section class="hero">
<div class="backdrop">${wall}</div>
<div class="wrap stage">
<div class="hero-copy">
<a href="${docs}changelog/" class="version"><b></b>v1.9.1 <span>${updates}</span>${i('chevron-right')}</a>
<h1>Meow<em>Flix</em></h1>
<div class="tagline">${tagline.replace('·','<span>·</span>')}</div>
<p>${lead.replace('\n',en?' <br>':'<br>')}</p>
<div class="actions"><a class="btn primary" href="${download}">${i('download')}${get}</a><a class="btn secondary" href="${github}">${i('github')}GitHub ${i('arrow-up-right')}</a></div>
${platforms}</div>
<button class="demo" data-view="/images/demo.gif" data-title="${demo}"><span>${i('play')}</span>${en?'Watch demo':'观看演示'}<small>00:20</small></button>
</div></section>
<section class="wrap block" id="features">${title('Features',headings[0])}
<div class="cards">${features.map(([icon,name,info,url])=>`<a href="${featureLink(url)}" class="panel feature"><div class="ico">${i(icon)}</div>${i('arrow-up-right')}<h3>${name}</h3><p>${info}</p></a>`).join('')}</div></section>
<section class="wrap block" id="paths">${title('How it works',headings[1])}
<div class="duo">${paths.map(pathCard).join('')}</div></section>
<section class="block gallery" id="preview">${title('Interface',headings[2])}
<div class="wrap">
<div class="switcher" role="group" aria-label="${en?'Select screenshot':'选择应用截图'}">${screens.map(([,label],n)=>`<button aria-pressed="${!n}">${label}</button>`).join('')}</div>
<div class="slideshow">
<button class="round prev" aria-label="${en?'Previous':'上一张'}">${i('chevron-left')}</button>
<div class="slides">${screens.map(([id,label,alt],n)=>`<button class="shot" data-view="/images/${id}.jpg" data-title="${label}" ${n?'hidden':''} aria-label="${en?'Enlarge ':'放大查看'}${label}"><img src="/images/${id}.jpg" width="1560" height="1000" alt="${alt}"><span>${i('maximize-2')}</span></button>`).join('')}</div>
<button class="round next" aria-label="${en?'Next':'下一张'}">${i('chevron-right')}</button>
</div>
<div class="slide-info" aria-live="polite"></div>
</div></section>
<section class="wrap block support">${title('Compatibility',headings[3])}
<div class="duo">
<div class="panel systems"><h3>${en?'Desktop apps':'桌面平台'}</h3>
${platforms}<p>${platformInfo}</p>
<a class="link" href="${docs}install/">${en?'Installation guide':'查看安装指南'} ${i('arrow-right')}</a></div>
<div class="panel players"><h3>${en?'Players for web casting':'网页投放播放器'}</h3><dl>
${players.map(([name,info])=>`<dt>${name}</dt><dd>${info}</dd>`).join('')}</dl>
<a class="link" href="${docs}players/">${en?'Compare remote controls':'对比遥控能力'} ${i('arrow-right')}</a></div></div>
</section>
<section class="start block"><div class="wrap">${title('Quick start',headings[4])}
<div class="steps">${steps.map(([name,details],n)=>`<div><span>0${n+1}</span><h3>${name}</h3><p>${details}</p></div>`).join('')}</div>
<div class="actions"><a class="btn primary" href="${docs}">${i('book-open')}${guide}</a><a href="${docs}faq/" class="btn secondary">${faq} ${i('arrow-right')}</a></div>
</div></section></main>`,'/',en,base+'/index.md')
  const markdown=[
    '# MeowFlix · '+tagline,lead,
    `[${get}](${download}) · [GitHub](${github}) · [v1.9.1 · ${updates}](${docs}changelog/) · [${demo}](/images/demo.gif)`,
    '## '+headings[0],features.map(([,name,info,url])=>`- [${name}](${featureLink(url)}) — ${info}`).join('\n'),
    '## '+headings[1],...paths.map(([name,info,url])=>`### [${name}](${docs}${url}/)\n\n${info}`),
    '## '+headings[2],screens.map(([id,,alt])=>`- [${alt}](/images/${id}.jpg)`).join('\n'),
    '## '+headings[3],platformInfo,players.map(([name,info])=>`- **${name}** — ${info}`).join('\n'),
    '## '+headings[4],steps.map(([name,info],n)=>`${n+1}. **${name}** — ${info}`).join('\n'),
    `[${guide}](${docs}) · [${faq}](${docs}faq/)`
  ].join('\n\n')+'\n'
  return {html,markdown}
}
