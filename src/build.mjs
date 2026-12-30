import {mkdirSync, rmSync, cpSync, writeFileSync} from 'node:fs'
import sharp from 'sharp'
import {home} from './home.mjs'
import {shell} from './shared.mjs'
import {buildDocs} from './docs.mjs'

rmSync('dist',{recursive:true,force:true})
cpSync('public','dist',{recursive:true})
for (const file of ['main.js','style.css']) cpSync('src/'+file,'dist/'+file)
const font = 'node_modules/@fontsource-variable/manrope/'
cpSync(font+'files/manrope-latin-wght-normal.woff2','dist/manrope.woff2')
cpSync(font+'LICENSE','dist/manrope-LICENSE.txt')
cpSync('node_modules/lucide-static/LICENSE','dist/lucide-LICENSE.txt')
// Extract the poster grid from the project's unmodified TV screenshot.
const screenshot=sharp('public/images/tv.jpg')
await Promise.all(Array.from({length:21},(_,n)=>screenshot.clone()
  .extract({left:30+169*(n%9),top:138+297*Math.floor(n/9),width:149,height:225})
  .webp({quality:93}).toFile('dist/images/p'+n+'.webp')))
const save=(path,html)=>{
  mkdirSync('dist'+path,{recursive:true})
  writeFileSync('dist'+path+'index.html',html)
  console.log('  '+path)
}
writeFileSync('dist/404.html',shell('找不到页面 · MeowFlix','页面不存在',`<main class="missing"><h1>404</h1><p>这个页面不存在，或已移动。</p><a href="/" class="btn primary">返回首页</a></main>`))

const directory=['# MeowFlix',
  '> MeowFlix 将 Emby / Jellyfin 网页投放到本机播放器，也能管理独立媒体库。支持 TMDB 元数据、内置播放与可选的 AI 接入。',
  '> Cast from Emby or Jellyfin to a desktop player, or build a standalone library with TMDB metadata, built-in playback and optional AI access.',
  '## 全文 / Full text', '- [双语文档全文 / All guides in Chinese and English](/llms-full.txt)']
const full=[]
for(const en of [false,true]){
  const base=en?'/en':''
  const {html,markdown}=home(en)
  save(base+'/',html)
  writeFileSync('dist'+base+'/index.md',markdown)
  mkdirSync('dist'+base+'/docs',{recursive:true})
  const pages=buildDocs(save,en)
  const language=en?'English':'简体中文'
  directory.push('## '+language,[
    `- [${en?'Homepage':'首页'}](${base}/)`,
    `- [${en?'Documentation':'使用文档'}](${base}/docs/)`,
    `- [${en?'Homepage in Markdown':'首页 Markdown'}](${base}/index.md)`,
    ...pages.map(p=>`- [${p.title}](${p.source}): ${p.desc}`)
  ].join('\n'))
  full.push('# MeowFlix · '+language,markdown.trim(),...pages.map(p=>p.markdown.trim()))
}
writeFileSync('dist/llms.txt',directory.join('\n\n')+'\n')
writeFileSync('dist/llms-full.txt',full.join('\n\n---\n\n')+'\n')
