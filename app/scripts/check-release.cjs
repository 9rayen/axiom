const fs=require('node:fs')
const env=process.env
if(!fs.readFileSync('src/gameHtml.ts','utf8').includes('tLab'))throw Error('Generate the AXIOM 2 bundle before shipping')
if(env.EAS_BUILD_PROFILE==='production'){
  if(env.EXPO_PUBLIC_DEV_UNLOCK!=='0')throw Error('Store builds must disable test unlock')
  const key=env.EAS_BUILD_PLATFORM==='ios'?env.EXPO_PUBLIC_RC_IOS_KEY:env.EXPO_PUBLIC_RC_ANDROID_KEY
  if(!key||key.startsWith('test_'))throw Error('Production RevenueCat key required')
  if(env.EXPO_PUBLIC_ONLINE_URL&&!env.EXPO_PUBLIC_SUPABASE_ANON_KEY)throw Error('Missing public Supabase key')
}
