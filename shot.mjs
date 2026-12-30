import {chromium} from "playwright-core"
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true})
for(const size of process.argv.slice(2)){
 const [width,height,url='']=size.split(',')
 const p=await browser.newPage({viewport:{width:+width,height:+height}})
 await p.goto('http://127.0.0.1:4173/'+url)
 await p.waitForTimeout(500)
 await p.screenshot({path:'../preview/tmp'+width+'.png'})
}
await browser.close()
