const test = require('node:test');
const assert = require('node:assert/strict');
const {handler} = require('../api/ethnos-google');
const env = {
  VERCEL_ENV:'preview',
  ETHNOS_GOOGLE_PREVIEW_ORIGIN:'https://ethnos-test.example',
  ETHNOS_GOOGLE_SUPABASE_URL:'https://ethnostest.supabase.co',
  ETHNOS_GOOGLE_SUPABASE_KEY:'sb_publishable_fake'
};
const path = '/api/ethnos-google';
const host = 'ethnos-test.example';
async function request(run, action, options = {}) {
  const headers = {};
  const response = {statusCode:0, body:'', headers,
    setHeader(key,value){headers[key]=value;},
    status(code){this.statusCode=code;return this;},
    end(body=''){this.body=body;return this;}
  };
  await run({url:path+action,method:options.method||'GET',headers:{host,...options.headers}},response);
  return response;
}
test('off in production, without config or on another host',async()=>{
  for(const [config,headers] of [[{...env,VERCEL_ENV:'production'},{}],[{},{}],[env,{host:'wrong.example'}]]){
    const response=await request(handler(undefined,config),'?action=available',{headers});
    assert.equal(response.statusCode,404);
  }
});
test('the real SDK sends a PKCE challenge and stores its proof in a scoped cookie',async()=>{
  const response=await request(handler(undefined,env),'?action=start');
  assert.equal(response.statusCode,303);
  const url=new URL(response.headers.Location);
  assert.equal(url.origin,'https://ethnostest.supabase.co');
  assert.equal(url.searchParams.get('provider'),'google');
  assert.equal(url.searchParams.get('code_challenge_method'),'s256');
  assert.ok(url.searchParams.get('code_challenge'));
  assert.equal(url.searchParams.get('redirect_to'),env.ETHNOS_GOOGLE_PREVIEW_ORIGIN+path+'?action=callback');
  assert.match(response.headers['Set-Cookie'],/^__Secure-ethnos-google-pkce=.+; Max-Age=600; Path=\/api\/ethnos-google; HttpOnly; Secure; SameSite=Lax$/);
});
test('callback needs proof; valid provider identity gets separate short session; logout requires same origin',async()=>{
  let exchanged=0;
  const run=handler(()=>({auth:{
    async exchangeCodeForSession(code){
      assert.equal(code,'fake-code');
      exchanged++;
      return {data:{session:{access_token:'fake-token',expires_in:3600,user:{id:'fake-id'}}}};
    },
    async getUser(token){
      return token==='fake-token'?{data:{user:{id:'fake-id',email:'<fake@example.test>'}}}:{error:new Error()};
    }
  }}),env);
  const missing=await request(run,'?action=callback&code=fake-code');
  assert.equal(missing.headers.Location,path+'?failed=1');
  assert.equal(exchanged,0);
  const ok=await request(run,'?action=callback&code=fake-code',{headers:{cookie:'__Secure-ethnos-google-pkce=proof'}});
  assert.equal(ok.headers.Location,path);
  assert.equal(exchanged,1);
  assert.match(ok.headers['Set-Cookie'][1],/^__Secure-ethnos-google=fake-token; Max-Age=600/);
  const profile=await request(run,'',{headers:{cookie:'__Secure-ethnos-google=fake-token'}});
  assert.match(profile.body,/&lt;fake@example.test&gt;/);
  assert.doesNotMatch(profile.body,/<fake@example.test>/);
  const bad=await request(run,'',{headers:{cookie:'__Secure-ethnos-google=invalid'}});
  assert.doesNotMatch(bad.body,/Sessão de teste iniciada/);
  assert.equal((await request(run,'?action=logout',{method:'POST',headers:{origin:'https://wrong.example'}})).statusCode,403);
  const logout=await request(run,'?action=logout',{method:'POST',headers:{origin:env.ETHNOS_GOOGLE_PREVIEW_ORIGIN}});
  assert.equal(logout.statusCode,303);
  assert.match(logout.headers['Set-Cookie'][0],/Max-Age=0/);
});
