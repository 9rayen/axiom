// Exercise both clients without credentials or a live Supabase project.
const { chromium }=require('playwright')
const { pathToFileURL }=require('node:url')
const assert=require('node:assert/strict')
const url=pathToFileURL(require('node:path').resolve(process.argv[2]||'dist/index.html')).href
;(async()=>{
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined})
  const errors=[]
  try{
    for(const mode of ['race','coop']){
      let joined=false,cast='',data=null
      const players=await Promise.all([true,false].map(async mine=>{
        const p=await browser.newPage({viewport:{width:844,height:390}})
        p.setDefaultTimeout(7000)
        p.on('pageerror',e=>errors.push(e.message))
        await p.addInitScript(()=>{window.AXIOM_BOOT={config:{onlineUrl:'https://fixture.invalid',anonKey:'mock'}}})
        await p.route('https://fixture.invalid/**',async route=>{
          const request=route.request()
          const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'POST, OPTIONS'}
          headers['Access-Control-Allow-Headers']='Authorization, apikey, content-type'
          if(request.method()==='OPTIONS')return route.fulfill({status:204,headers})
          const {op,arg}=request.postDataJSON()
          if(op==='join')joined=true
          if(op==='cast')cast=arg.spell
          if(op==='save')data=arg.progress
          const payload=!op?{access_token:'mock'}:op==='load'?{best:{'1-1':2},medals:{'1-1':true}}:
            {id:'test-room',mode,mine,wait:joined?-1:null,closed:false,age:cast&&!mine?.2:null,
             since:cast&&mine?.2:null,incoming:mine?'':cast,outgoing:mine?cast:''}
          await route.fulfill({json:payload,headers})
        })
        await p.goto(url);await p.click('#tClub')
        await p.getByPlaceholder('Email address').fill('fixture@example.invalid')
        await p.getByPlaceholder('Email code').fill('000000')
        await p.getByText('Sign in',{exact:true}).click()
        await p.getByText('Merge cloud progress',{exact:true}).click()
        await p.getByText('Stars and medals synced.').waitFor()
        return p
      }))
      assert.equal(data.best['1-1'],2);assert(!('full' in data))
      const [a,b]=players
      await a.getByText(mode==='race'?'Host race':'Host co-op',{exact:true}).click()
      await a.getByText('Invite',{exact:true}).waitFor()
      await b.getByPlaceholder('Private room code').fill('test-room')
      await b.getByText('Join',{exact:true}).click()
      for(const p of players)await p.waitForSelector('#match button')
      const spell=mode==='race'?'heavy':'boost'
      await a.getByText(spell,{exact:true}).click()
      await b.locator('#match span').filter({hasText:spell}).waitFor()
      assert.deepEqual(...await Promise.all(players.map(p=>p.evaluate(()=>window.__axiom.sim.level.map))))
      for(const p of players)await p.close()
      console.log(mode+' two-client fixture passed')
    }
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
