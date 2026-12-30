import {readFileSync} from 'node:fs'

export const github = 'https://github.com/EasyTidy/MeowFlix'
export const download = github+'/releases'
export const read = path => readFileSync(path,'utf8')
export const attr = text => text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
export function i(name) {
  if (name === 'windows') return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M1 1h10v10H1zM13 1h10v10H13zM1 13h10v10H1zM13 13h10v10H13z"/></svg>'
  const brand = ['github','linux','apple'].includes(name)
  return read('node_modules/'+(brand?'simple-icons':'lucide-static')+'/icons/'+name+'.svg')
    .replace(/<title>.*?<\/title>/,'').replace('<svg','<svg aria-hidden="true"'+(brand?' fill="currentColor"':''))
}
const navItems = [['/','首页','Home'],['/#features','功能特性','Features'],['/#preview','界面预览','Screenshots'],['/docs/','使用文档','Docs'],['/docs/changelog/','更新日志','Changelog']]
export function languages(route,en){
  const link=(english,lang,label,name)=>`<a href="${english?'/en':''}${route}" lang="${lang}" hreflang="${lang}" aria-label="${name}" ${english===en?'aria-current="page"':''}>${label}</a>`
  return `<div class="languages" role="group" aria-label="${en?'Language':'语言'}">${link(false,'zh-CN','中','简体中文')}<span aria-hidden="true">/</span>${link(true,'en','EN','English')}</div>`
}
export function shell(title,desc,body,route='/',en=false,markdown=''){
  const base=en?'/en':''
  const logo=`<a class="logo" href="${base}/"><img src="/images/logo.png" alt="" width="36" height="36">MeowFlix</a>`
  const active = route==='/' || route==='/docs/changelog/'?route:'/docs/'
  const picker=languages(route,en)
  return `<!doctype html>
<html lang="${en?'en':'zh-CN'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${attr(title)}</title><meta name="description" content="${attr(desc)}">
${markdown?`<link rel="alternate" type="text/markdown" href="${markdown}">
<link rel="describedby" href="/llms.txt">
<link rel="alternate" hreflang="zh-CN" href="${route}"><link rel="alternate" hreflang="en" href="/en${route}">`:''}
<meta name="theme-color" content="#090b10"><link rel="icon" href="/images/logo.png">
<link rel="preload" as="font" type="font/woff2" href="/manrope.woff2" crossorigin>
<link rel="stylesheet" href="/style.css"><script defer src="/main.js"></script></head>
<body class="${route==='/'?'landing':'manual'}">
<header id="topbar"><div class="wrap bar">
${logo}
<nav id="menu" aria-label="${en?'Main navigation':'主导航'}">${navItems.map(([url,zh,english])=>`<a href="${base}${url}" ${url===active?'aria-current="page"':''}>${en?english:zh}</a>`).join('')}</nav>
<div class="tools">${picker}<a class="gh" href="${github}" aria-label="GitHub">${i('github')}</a>
<a class="btn primary compact" href="${download}" aria-label="${en?'Download':'下载'}">${i('download')}<span>${en?'Download':'下载'}</span></a>
<button id="toggle" aria-label="${en?'Menu':'导航菜单'}" aria-controls="menu" aria-expanded="false">${i('menu')}${i('x')}</button></div>
</div></header>
${body}
<footer><div class="wrap">${logo}<span>© 2026 EasyTidy · MIT License</span>
<div><a href="${base}/docs/">${en?'Docs':'使用文档'}</a><a href="${base}/docs/changelog/">${en?'Changelog':'更新日志'}</a><a href="${github}">GitHub ${i('arrow-up-right')}</a>${picker}</div></div></footer>
<dialog id="viewer" aria-label="${en?'Preview':'界面预览'}"><div class="caption"><strong></strong><button aria-label="${en?'Close preview':'关闭预览'}" data-close>${i('x')}</button></div><div class="media"></div></dialog>
</body></html>`
}
