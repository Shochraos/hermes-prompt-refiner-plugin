import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import { TextEncoder, TextDecoder } from 'node:util'
import { webcrypto } from 'node:crypto'

const golden = {
  input_revision:2,
  expected_route:{provider:'openai-codex',model:'fixture-model'},
  prepared:{original_draft:'Bitte erkläre ./build.sh; nicht ausführen.',source_messages:[{id:'11111111-1111-4111-8111-111111111111',role:'user',sequence:0,truncated:false,text:'Nur erklären.'}],files:[{id:'22222222-2222-4222-8222-222222222222',kind:'text',name:'notes.txt',text:'Keine Builds.\n'}],turns:[{role:'user',text:'Deutsch bitte.'},{role:'assistant',text:'Gern.'}],user_input:'Formuliere die Anfrage präzise.',candidate_prompt:null},
  execution:{model_override:null,reasoning_effort:null},
  preview_digest:'8be8824e2a8a13f5808bf27ced818e40a015fd88f52cb980fbc5626c3ec27a8b'
}
const plain = value => JSON.parse(JSON.stringify(value))
const description = {configured_route:golden.expected_route,configured_reasoning_effort:'high',execution_support:{model_override:true,reasoning_effort:true},image_eligibility:'not_confirmed',host_fallback_unresolved:true,model_timeout_seconds:90,compatibility_baseline:'081e8d9b75b2bedae297a89232b04ef9be7b26a0',limits:{max_files:8,max_images:3,max_text_file_bytes:65536,max_model_text_bytes:131072,max_image_bytes:1048576,max_image_pixels:4000000,max_rpc_bytes:6291456,max_candidate_bytes:32768,max_reply_bytes:16384,max_source_messages:40,max_turns:64,max_output_tokens:4096,max_running_jobs:2,max_retained_jobs:8,result_ttl_seconds:120}}
const deferred = () => { let resolve; const promise = new Promise(r => {resolve=r}); return {promise,resolve} }
function makeAtom(value) { const listeners = new Set(); return {get:()=>value,set:v=>{value=v;for(const fn of listeners)fn(value)},listen:fn=>{listeners.add(fn);return()=>listeners.delete(fn)}} }
async function load({selectionOnly = true, oldSdk = false, tip = false} = {}) {
  const options = [], contributions = [{area:'workspace'}], requests = [], disposers = [], removals = [], cancellations = [], navigations = [], reveals = [], composerWrites = [], workspaces = [], notices = []
  const route = {connectionId:'conn',mode:'remote',profile:'profile',targetProfile:'target'}
  const state = {focusedSessionOwner:makeAtom({connectionId:'conn',profile:'profile'}),focusedStoredSessionId:makeAtom(null),focusedSessionId:makeAtom(null)}
  let catalogData = {providers:[{slug:'openai-codex',name:'openai-codex',capabilities:{'fixture-model':{reasoning:true,can_disable_reasoning:true}}}]}, statusResult = {}, epoch = 1, draft = async () => 'stored draft', routes = async () => [route], request = async () => ({ok:true,data:description})
  const visibility = makeAtom(false)
  const host = {state,composer:{getDraft:id=>draft(id),setDraft:(...args)=>composerWrites.push(args)},profileRoutes:()=>routes(),requestProfile:(...args)=>{requests.push(args);return request(...args)},openWorkspace:(id,options)=>{const workspace={id,...options,closed:false,close(){workspace.closed=true;visibility.set(false);options.onClose()}};workspaces.push(workspace);contributions[0]=workspace;visibility.set(true);return workspace.close},paneVisibility:()=>visibility,revealPane:id=>{reveals.push(id);visibility.set(true)},navigate:path=>navigations.push(path),notify:notice=>notices.push(notice)}
  const cache = {cancelQueries:q=>{cancellations.push(plain(q));return Promise.resolve()},removeQueries:q=>removals.push(plain(q))}
  const sdk = {atom:makeAtom,useValue:a=>a.get(),useQuery:o=>{options.push(o);return o.queryKey[1]==='model-options'?{data:catalogData}:o.enabled?statusResult:{}},queryClient:cache,host,gatewayActivationEpoch:()=>epoch,COMPOSER_AREAS:{actions:'composer.actions'},Button:function Button(){},Textarea:function Textarea(){},Checkbox:function Checkbox(){},DropdownMenu:function DropdownMenu(){},DropdownMenuTrigger:function DropdownMenuTrigger(){},DropdownMenuContent:function DropdownMenuContent(){},DropdownMenuItem:function DropdownMenuItem(){},Dialog:function Dialog(){},DialogContent:function DialogContent(){},DialogTitle:function DialogTitle(){},ModelCatalogMenu:function ModelCatalogMenu(){},ModelMenuCloseContext:{Provider:function Provider(){}},REASONING_EFFORTS:['minimal','low','medium','high','xhigh','max','ultra'],REASONING_EFFORT_VALUES:['none','minimal','low','medium','high','xhigh','max','ultra'],catalogProviderMatches:(p,v)=>p.slug===v||p.name===v||p.aliases?.includes(v),reasoningEffortLabel:value=>value === 'none'?'Off':value ? value[0].toUpperCase()+value.slice(1) : ''}
  sdk.Codicon = function Codicon(){}
  if (tip) sdk.Tip = function Tip(){}
  if (!oldSdk) sdk.MODEL_CATALOG_CAPABILITIES = {selectionOnly}
  const slots = [], effectDeps = []; let hook = 0, effectHook = 0, effectsEnabled = false, pendingEffects = []
  const react = {useState:v=>{const i=hook++;if (!(i in slots)) slots[i]=v;return [slots[i],value=>{slots[i]=typeof value==='function'?value(slots[i]):value}]},useRef:v=>{const i=hook++;if (!(i in slots)) slots[i]={current:v};return slots[i]},useEffect:(fn,deps)=>{const i=effectHook++;if(!effectsEnabled)return;if(!effectDeps[i] || deps.some((v,j)=>!Object.is(v,effectDeps[i][j]))){effectDeps[i]=deps;pendingEffects.push(fn)}}}
  const jsx = {jsx:(type,props,key)=>({type,props,key}),jsxs:(type,props,key)=>({type,props,key})}
  let bitmapCalls=0
  const context = vm.createContext({TextEncoder,TextDecoder,crypto:webcrypto,Uint8Array,Blob,atob,btoa,console,ResizeObserver:class { constructor(measure){this.measure=measure} observe(el){el.measure=this.measure} disconnect(){} },createImageBitmap:async()=>{bitmapCalls++;return {width:1,height:1,close(){}}}})
  const namespaces = {'@hermes/plugin-sdk':sdk,'react':react,'react/jsx-runtime':jsx}
  const source = await readFile(new URL('../desktop/plugin.js',import.meta.url),'utf8')
  const mod = new vm.SourceTextModule(source,{context})
  await mod.link(async spec => {
    assert.ok(Object.hasOwn(namespaces,spec),`unexpected import ${spec}`)
    const exports = namespaces[spec]
    return new vm.SyntheticModule(Object.keys(exports),function(){for(const [k,v] of Object.entries(exports))this.setExport(k,v)},{context})
  })
  await mod.evaluate()
  const ctx = {register:c=>contributions.push(c),onDispose:f=>disposers.push(f),os:{writeClipboard:async()=>true},files:{}}
  return {mod,ctx,contributions,requests,options,cache,composerWrites,removals,cancellations,navigations,reveals,workspaces,notices,host,state,route,visibility,get bitmapCalls(){return bitmapCalls},setSelectionOnly:v=>{sdk.MODEL_CATALOG_CAPABILITIES.selectionOnly=v},enableEffects:()=>{effectsEnabled=true},flushEffects:()=>{const work=pendingEffects;pendingEffects=[];work.forEach(fn=>fn())},render:()=>{hook=0;effectHook=0;const pane=contributions[0].render();return pane.type(pane.props)},setCatalog:v=>{catalogData=v},setStatusResult:v=>{statusResult=v},setEpoch:v=>{epoch=v},setDraft:v=>{draft=v},setRoutes:v=>{routes=v},setRequest:v=>{request=v},disposers}
}
function fixture(mod, overrides={}) {
  let current, n=0
  const calls=[], copies=[], removals=[], cancellations=[]
  const route={connectionId:'conn',profile:'profile',targetProfile:'target'}
  const deps = {captureOrigin:async()=>({route,storedId:null,runtimeId:null,draft:''}),requestProfile:async(r,m,p)=>{calls.push({route:r,method:m,params:plain(p)});if(m.endsWith('describe')) return {ok:true,data:description};if(m.endsWith('prepare'))return {ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}};if(m.endsWith('start'))return {ok:true,data:{identity:p.identity,handle:{job_id:'a'.repeat(32),result_capability:'A'.repeat(43)}}};return {ok:true,data:{released:true,abandoned:false}}},readSelectedFile:async x=>x,writeClipboard:async value=>{copies.push(value);return true},queryClient:{cancelQueries:q=>{cancellations.push(plain(q));return Promise.resolve()},removeQueries:q=>removals.push(plain(q))},newId:()=>`00000000-0000-4000-8000-${String(++n).padStart(12,'0')}`,publish:s=>{current=s},...overrides}
  const controller=mod.namespace.createController(deps)
  return {controller,calls,copies,removals,cancellations,get state(){return current}}
}

test('actual module registers native action and pane; fresh capture never reads composer',async()=>{
  const f=await load(); let reads=0; f.setDraft(async()=>{reads++;return 'should not read'})
  f.mod.namespace.default.register(f.ctx)
  assert.deepEqual(f.contributions.map(c=>c.area),['workspace','composer.actions']);assert.equal(f.workspaces.length,0)
  await tick(); const action=actionButton(f); action.props.onClick()
  await new Promise(resolve=>setImmediate(resolve)); await new Promise(resolve=>setImmediate(resolve))
  assert.equal(reads,0); assert.equal(f.requests.length,1); assert.equal(f.requests[0][1],'plugin.prompt-refiner.describe')
  const pane=f.contributions[0].render(); pane.type(pane.props)
  assert.equal(f.options[0].enabled,false);assert.equal(f.options[0].retry,false);assert.equal(f.options[0].refetchInterval,3000)
  f.disposers[0]()
})

test('composer action is an accent sparkle icon sized to the composer controls',async()=>{
  const f=await load()
  f.mod.namespace.default.register(f.ctx);await tick()
  const action=actionButton(f)
  assert.equal(action.props.type,'button')
  assert.equal(action.props.variant,'ghost')
  assert.equal(action.props.size,'icon')
  assert.equal(action.props.title,'Refine prompt')
  assert.equal(action.props.children.type.name,'Codicon')
  assert.deepEqual(plain(action.props.children.props),{name:'sparkle',size:'1rem'})
  assert.deepEqual(plain(action.props.style),{width:'var(--composer-control-size, 2.25rem)',height:'var(--composer-control-size, 2.25rem)',padding:0,marginInlineEnd:'.375rem',borderRadius:'var(--portal-radius-composer-control, var(--radius-md, .375rem))',color:'var(--portal-text-brand, var(--dt-primary))'})
})

test('composer action uses the host tooltip when the SDK provides one',async()=>{
  const f=await load({tip:true})
  f.mod.namespace.default.register(f.ctx);await tick()
  const rendered=actionNodes(f), tip=rendered[0]
  assert.equal(tip.type.name,'Tip')
  assert.deepEqual({label:tip.props.label,placement:tip.props.placement,delayDuration:tip.props.delayDuration,hoverable:tip.props.hoverable},{label:'Refine prompt',placement:'control',delayDuration:350,hoverable:true})
  const action=rendered.find(n=>n.props?.['aria-label']==='Refine prompt')
  assert.equal(tip.props.children,action)
  assert.equal(action.props.title,undefined)
  assert.equal(action.props['aria-label'],'Refine prompt')
})

test('stored capture guards the full owner tuple across draft read',async()=>{
  const f=await load(), wait=deferred(); f.state.focusedStoredSessionId.set('stored'); f.state.focusedSessionId.set('runtime');f.setDraft(()=>wait.promise)
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();f.setEpoch(2);wait.resolve('draft')
  await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve))
  assert.equal(f.requests.length,0)
})

test('prepare and send are distinct; golden prepared payload and digest are forwarded literally',async()=>{
  const f=fixture((await load()).mod), c=f.controller
  await c.open();assert.deepEqual(f.calls.map(x=>x.method),['plugin.prompt-refiner.describe'])
  c.setInput({draft:'manual'}); c.setInput({userInput:'refine'})
  assert.equal(f.calls.length,1)
  await c.prepare();assert.equal(f.calls.at(-1).method,'plugin.prompt-refiner.prepare')
  assert.equal(f.calls.filter(x=>x.method.endsWith('start')).length,0)
  await c.send();const start=f.calls.at(-1)
  assert.equal(start.method,'plugin.prompt-refiner.start')
  assert.equal(start.params.identity.input_revision,2)
  assert.deepEqual(start.params.expected_route,golden.expected_route)
  assert.deepEqual(start.params.prepared,golden.prepared)
  assert.deepEqual(start.params.execution,golden.execution)
  assert.equal(start.params.protocol_version,2);assert.equal(f.calls[0].params.protocol_version,2)
  assert.equal(start.params.preview_digest,golden.preview_digest)
  assert.equal(JSON.stringify(f.state.job.queryKey).includes('A'.repeat(43)),false)
})

test('session execution is sent in v2 and invalidates a preview',async()=>{
  const f=fixture((await load()).mod),c=f.controller
  await c.open();c.setInput({userInput:'question'});c.setExecution({model_override:{provider:'trusted',model:'model'}})
  await c.prepare();const prepare=f.calls.at(-1)
  assert.equal(prepare.params.protocol_version,2);assert.deepEqual(prepare.params.execution,{model_override:{provider:'trusted',model:'model'},reasoning_effort:null})
  assert.deepEqual(prepare.params.expected_route,{provider:'trusted',model:'model'})
  c.setExecution({model_override:{provider:'trusted',model:'other'}});assert.equal(f.state.prepared,null)
  await c.prepare();await c.send();const start=f.calls.at(-1)
  assert.equal(start.params.protocol_version,2);assert.deepEqual(start.params.execution,{model_override:{provider:'trusted',model:'other'},reasoning_effort:null})
  assert.deepEqual(start.params.expected_route,{provider:'trusted',model:'other'})
})

test('candidate edits survive late proposal; copy is explicit and acknowledgement checked',async()=>{
  const f=fixture((await load()).mod,{writeClipboard:async()=>false}), c=f.controller
  await c.open();c.setInput({draft:'x'});c.setInput({userInput:'y'});await c.prepare();await c.send()
  const identity=f.state.job.identity;c.editCandidate('manual edit')
  c.acceptStatus({ok:true,data:{identity,state:'succeeded',result:{assistant_reply:'Reply',candidate_prompt:'new proposal',reported_route:{provider:null,model:null},usage:null,cost:null},error:null}},identity)
  assert.equal(f.state.candidate,'manual edit');assert.equal(f.state.proposal,'new proposal')
  await c.copy();assert.match(f.state.error,/Clipboard unavailable/)
  c.applyProposal();assert.equal(f.state.candidate,'new proposal');assert.equal(f.state.prepared,null)
  await new Promise(resolve=>setImmediate(resolve));assert.equal(f.removals.length,1)
})

test('discard fences pending capture and pending prepare',async()=>{
  const wait=deferred(), f=fixture((await load()).mod,{captureOrigin:()=>wait.promise}), c=f.controller
  const opening=c.open();c.discard();wait.resolve({route:{connectionId:'c',profile:'p',targetProfile:'t'},draft:'secret'})
  await opening;assert.equal(f.state.origin,null);assert.equal(f.calls.length,0)
  const w=deferred(), g=fixture((await load()).mod,{requestProfile:async(r,m)=>m.endsWith('describe')?{ok:true,data:description}:w.promise})
  await g.controller.open();g.controller.setInput({userInput:'x'});const p=g.controller.prepare();g.controller.discard();w.resolve({ok:true,data:{...golden,redacted:false}});await p
  assert.equal(g.state.prepared,null);assert.equal(g.state.origin,null)
})

test('discard releases live job and clears the exact query without capability keys',async()=>{
  const f=fixture((await load()).mod),c=f.controller
  await c.open();c.setInput({draft:'x'});c.setInput({userInput:'y'});await c.prepare();await c.send();const key=plain(f.state.job.queryKey)
  c.discard();await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual(f.cancellations,[{queryKey:key,exact:true}]);assert.deepEqual(f.removals,[{queryKey:key,exact:true}])
  assert.equal(f.calls.at(-1).method,'plugin.prompt-refiner.release');assert.equal(f.state.origin,null)
})

test('production panel creates a live status query with captured route and closure-only capability',async()=>{
  const f=await load(), handle={job_id:'a'.repeat(32),result_capability:'Z'.repeat(43)}
  f.setRequest(async (route,method,params)=>{
    if(method.endsWith('describe')) return {ok:true,data:description}
    if(method.endsWith('prepare')) return {ok:true,data:{...golden,input_revision:params.input_revision,expected_route:params.expected_route,execution:params.execution,redacted:false}}
    if(method.endsWith('start')) return {ok:true,data:{identity:params.identity,handle}}
    if(method.endsWith('status')) return {ok:true,data:{identity:params.identity,state:'pending',result:null,error:null}}
    return {ok:true,data:{released:true,abandoned:false}}
  })
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick()
  await new Promise(resolve=>setImmediate(resolve))
  const render=()=>f.render()
  const collect=(node,out=[])=>{if(!node||typeof node!=='object')return out;out.push(node);const children=node.props?.children;for(const child of Array.isArray(children)?children:[children])collect(child,out);return out}
  let nodes=collect(render()), inputs=nodes.filter(n=>n.type==='textarea')
  inputs[0].props.onChange({target:{value:'question',style:{},scrollHeight:28}})
  nodes=collect(render());nodes.find(n=>n.props?.['aria-label']==='Send').props.onClick()
  await new Promise(resolve=>setImmediate(resolve))
  render();const options=f.options.at(-1)
  assert.equal(options.enabled,true);assert.equal(options.refetchInterval,3000);assert.equal(options.retry,false)
  assert.equal(JSON.stringify(options.queryKey).includes(handle.result_capability),false)
  await options.queryFn();const call=f.requests.at(-1)
  assert.equal(call[1],'plugin.prompt-refiner.status');assert.deepEqual(plain(call[0]),f.route);assert.equal(call[2].handle.result_capability,handle.result_capability)
})

test('selection forwards only explicit snapshots and send prepares the current revision',async()=>{
  const f=fixture((await load()).mod),c=f.controller
  await c.open();c.setInput({userInput:'question'})
  const selected={id:'11111111-1111-4111-8111-111111111111',role:'user',sequence:0,truncated:false,text:'selected'}
  await c.setSelection({messages:[selected]});await c.prepare()
  const input=f.calls.find(x=>x.method.endsWith('prepare')).params.input
  assert.deepEqual(input.source_messages,[selected]);assert.deepEqual(input.files,[])
  c.editCandidate('changed');await c.send()
  assert.equal(f.calls.filter(x=>x.method.endsWith('start')).length,1)
  assert.equal(f.calls.filter(x=>x.method.endsWith('prepare')).at(-1).params.input.candidate_prompt,'changed')
})

test('discard while start is in flight releases a later acknowledged job',async()=>{
  const wait=deferred(), calls=[]
  const f=fixture((await load()).mod,{requestProfile:async(r,m,p)=>{
    calls.push(m)
    if(m.endsWith('describe'))return {ok:true,data:description}
    if(m.endsWith('prepare'))return {ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}}
    if(m.endsWith('start'))return wait.promise.then(()=>({ok:true,data:{identity:p.identity,handle:{job_id:'a'.repeat(32),result_capability:'A'.repeat(43)}}}))
    return {ok:true,data:{released:false,abandoned:true}}
  }})
  const c=f.controller;await c.open();c.setInput({draft:'x'});c.setInput({userInput:'y'});await c.prepare()
  const sending=c.send();await tick();c.discard();wait.resolve();await sending;await new Promise(resolve=>setImmediate(resolve))
  assert.equal(f.state.origin,null);assert.ok(calls.includes('plugin.prompt-refiner.release'));assert.equal(f.removals.length,1)
})

test('malformed terminal status cannot publish discussion or candidate',async()=>{
  const f=fixture((await load()).mod),c=f.controller
  await c.open();c.setInput({draft:'x'});c.setInput({userInput:'y'});await c.prepare();await c.send()
  const identity=f.state.job.identity
  c.acceptStatus({ok:true,data:{identity,state:'succeeded',result:{assistant_reply:'reply',candidate_prompt:'candidate',reported_route:{provider:null,model:null},usage:null,cost:17},error:null}},identity)
  assert.equal(f.state.candidate,'');assert.deepEqual(plain(f.state.turns),[])
})

const nodes = (node,out=[]) => { if (!node || typeof node !== 'object') return out; out.push(node); const c=node.props?.children; for(const child of Array.isArray(c)?c:[c]) nodes(child,out); return out }
const tick = () => new Promise(resolve=>setImmediate(resolve))
const actionNodes = f => { const action=f.contributions[1].render(); return nodes(action.type(action.props)) }
const actionButton = f => actionNodes(f).find(n=>n.props?.['aria-label']==='Refine prompt')
const messageInput = f => nodes(f.render()).find(n=>n.props?.['aria-label']==='Message the refiner')
const click = (f,label) => nodes(f.render()).find(n=>n.props?.children===label || n.props?.['aria-label']===label).props.onClick()
const pick = (f,label) => { nodes(f.render()).find(n=>n.type?.name==='DropdownMenu' && nodes(n).some(x=>x.props?.['aria-label']==='Add context or attachments')).props.onOpenChange(true); nodes(f.render()).find(n=>n.type?.name==='DropdownMenuItem' && n.props.children===label).props.onSelect() }
const typeMessage = (f,value) => messageInput(f).props.onChange({target:{value}})
const review = f => nodes(f.render()).find(n=>n.props?.['aria-label']==='Send').props.onClick()
const key = (input, options = {}) => {
  const event = {key:'Enter',defaultPrevented:false,preventDefault(){this.defaultPrevented=true},...options}
  input.props.onKeyDown?.(event)
  return event.defaultPrevented
}

test('rendered send prepares and starts once, without a review dialog',async()=>{
  const f=await load(), wait=deferred()
  f.setRequest(async(r,m,p)=>m.endsWith('describe')?{ok:true,data:description}:m.endsWith('prepare')?wait.promise:m.endsWith('start')?{ok:true,data:{identity:p.identity,handle:{job_id:'a'.repeat(32),result_capability:'A'.repeat(43)}}}:{ok:true,data:{released:true,abandoned:false}})
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick();typeMessage(f,'hello')
  const send=nodes(f.render()).find(n=>n.props?.['aria-label']==='Send'), input=messageInput(f)
  assert.equal(key(input),true);send.props.onClick();key(input);await tick()
  assert.equal(f.requests.filter(r=>r[1].endsWith('prepare')).length,1)
  assert.equal(nodes(f.render()).some(n=>n.props?.children==='Review request'),false)
  const request=f.requests.find(r=>r[1].endsWith('prepare'))[2]
  wait.resolve({ok:true,data:{...golden,input_revision:request.input_revision,expected_route:request.expected_route,execution:request.execution,redacted:false}});await tick();await tick()
  assert.equal(f.requests.filter(r=>r[1].endsWith('start')).length,1)
})

test('send progress stays immediately above the composer, outside conversation scrolling',async()=>{
  const f=await load(), preparing=deferred(), starting=deferred(), discussion='Long conversation line\n'.repeat(100)
  f.setRequest(async(r,m,p)=>{
    if(m.endsWith('describe')) return {ok:true,data:description}
    if(m.endsWith('prepare')) {
      await preparing.promise
      return {ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}}
    }
    if(m.endsWith('start')) {
      await starting.promise
      return {ok:true,data:{identity:p.identity,handle:{job_id:'a'.repeat(32),result_capability:'A'.repeat(43)}}}
    }
    return {ok:true,data:{released:true,abandoned:false}}
  })
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick()
  const checkStatus = text => {
    const pane=f.render(), siblings=pane.props.children.filter(Boolean), main=siblings.find(n=>n.type==='main')
    const status=siblings.find(n=>n.props.role==='status'), composer=siblings[siblings.indexOf(status)+1]
    assert.ok(siblings.indexOf(status)>siblings.indexOf(main));assert.equal(nodes(composer).some(n=>n.type==='textarea'),true)
    assert.deepEqual(nodes(status).map(n=>n.props?.children).filter(value=>typeof value==='string'),text ? [text] : [])
    return nodes(main)
  }
  assert.ok(checkStatus(null).some(n=>n.props?.children==='Refine your prompt'))
  typeMessage(f,'first');review(f);await tick()
  const busy='Refiner is thinking...'
  assert.deepEqual(f.requests.map(r=>r[1]),['plugin.prompt-refiner.describe','plugin.prompt-refiner.prepare'])
  assert.equal(checkStatus('Preparing request…').some(n=>n.props?.children==='Refine your prompt'),false)
  preparing.resolve();await tick()
  assert.equal(f.requests.at(-1)[1],'plugin.prompt-refiner.start')
  assert.equal(checkStatus('Starting request…').some(n=>n.props?.children==='Refine your prompt'),false)
  starting.resolve();await tick()
  assert.equal(checkStatus(busy).some(n=>n.props?.children==='Refine your prompt'),false)
  f.setStatusResult({isError:true})
  checkStatus('Status unavailable. The request may still be running.')
  f.setStatusResult({})
  const controller=f.contributions[0].render().props.controller, identity=controller.getState().job.identity
  controller.acceptStatus({ok:true,data:{identity,state:'succeeded',result:{assistant_reply:discussion,candidate_prompt:null,reported_route:{provider:null,model:null},usage:null,cost:null},error:null}},identity)
  assert.ok(checkStatus(null).some(n=>n.props?.children===discussion))
  typeMessage(f,'follow-up');review(f);await tick()
  assert.ok(checkStatus(busy).some(n=>n.props?.children===discussion))
})

test('only plain Enter in the message editor sends',async()=>{
  const f=await load();f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick()
  const controller=f.contributions[0].render().props.controller
  controller.editCandidate('final prompt');typeMessage(f,'  \n  ')
  assert.equal(nodes(f.render()).find(n=>n.props?.['aria-label']==='Send').props.disabled,true)
  key(messageInput(f));review(f);await tick()
  assert.equal(f.requests.filter(r=>r[1].endsWith('prepare')).length,0)
  typeMessage(f,'first paragraph\n\nsecond paragraph')
  let input=messageInput(f)
  for (const options of [{shiftKey:true},{ctrlKey:true},{metaKey:true},{altKey:true},{nativeEvent:{isComposing:true}},{nativeEvent:{keyCode:229}}]) assert.equal(key(input,options),false)
  assert.equal(key(input,{repeat:true}),true)
  input.props.onCompositionStart();input=messageInput(f);assert.equal(key(input),false);input.props.onCompositionEnd()
  const final=nodes(f.render()).find(n=>n.props?.value==='final prompt')
  assert.equal(key(final),false)
  await tick();assert.equal(f.requests.filter(r=>r[1].endsWith('prepare')).length,0)
  assert.equal(key(input),true);await tick()
  const prepare=f.requests.find(r=>r[1].endsWith('prepare'))
  assert.equal(prepare[2].input.user_input,'first paragraph\n\nsecond paragraph')
})

test('discussion, correction and final remain distinct and only final is copied',async()=>{
  const f=await load(),copies=[];f.ctx.os.writeClipboard=async text=>{copies.push(text);return false}
  f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime');f.setDraft(async()=> 'original private draft')
  f.setRequest(async(r,m,p)=>m.endsWith('describe')?{ok:true,data:description}:m.endsWith('prepare')?{ok:true,data:{...golden,prepared:p.input,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}}:m.endsWith('start')?{ok:true,data:{identity:p.identity,handle:{job_id:'a'.repeat(32),result_capability:'A'.repeat(43)}}}:{ok:true,data:{released:true,abandoned:false}})
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
  typeMessage(f,'edited draft');review(f);await tick()
  const controller=f.contributions[0].render().props.controller
  const finish=(reply,candidate,reported_route={provider:null,model:null})=>{const identity=controller.getState().job.identity;controller.acceptStatus({ok:true,data:{identity,state:'succeeded',result:{assistant_reply:reply,candidate_prompt:candidate,reported_route,usage:null,cost:null},error:null}},identity)}
  const first=f.requests.find(r=>r[1].endsWith('prepare'))[2].input;assert.equal(first.original_draft,'');assert.equal(first.user_input,'edited draft');assert.equal(JSON.stringify(first).includes('original private draft'),false)
  finish('Working draft one. What format?',null);let all=nodes(f.render());assert.ok(all.some(n=>n.props?.children==='Working draft one. What format?'));assert.equal(all.some(n=>n.props?.children==='Copy Prompt & Close'),false)
  typeMessage(f,'Use a table');review(f);await tick();const second=f.requests.filter(r=>r[1].endsWith('prepare')).at(-1)[2].input;assert.deepEqual(plain(second.turns),[{role:'user',text:'edited draft'},{role:'assistant',text:'Working draft one. What format?'}]);finish('Working draft two. Anything else?',null,{provider:'review-provider',model:'review-model'})
  all=nodes(f.render());assert.ok(all.some(n=>n.props?.children==='Working draft two. Anything else?'));assert.equal(all.some(n=>n.props?.children==='Copy Prompt & Close'),false)
  assert.ok(all.some(n=>n.props?.children==='Reported by Hermes: review-provider / review-model'))
  typeMessage(f,'Approved');review(f);await tick();finish('Final wording\nReady.','Final wording');all=nodes(f.render())
  assert.equal(all.some(n=>typeof n.props?.children==='string' && n.props.children.startsWith('Reported by Hermes:')),false)
  assert.ok(all.some(n=>Array.isArray(n.props?.children) && n.props.children[0]==='Final prompt'))
  const turns=all.filter(n=>n.props?.role==='group')
  assert.deepEqual(turns.map(n=>n.props['aria-label']),['You','Refiner','You','Refiner','You','Refiner'])
  assert.equal(turns.at(-2).props.children,'Approved');assert.equal(turns.at(-1).props.children,'Ready.')
  assert.match(turns.at(-2).props.className,/\bpr-turn-user\b/);assert.doesNotMatch(turns.at(-1).props.className,/\bpr-turn-user\b/)
  assert.ok(turns.every(n=>n.props['data-selectable-text']==='true'))
  assert.equal(all.some(n=>['You','Refiner','Final wording'].includes(n.props?.children)),false)
  const oldCopy=all.find(n=>n.props?.children==='Copy Prompt & Close');oldCopy.props.onClick();await tick();assert.deepEqual(copies,['Final wording'])
  typeMessage(f,'Change the tone');review(f);await tick();finish('New working draft. Is this tone right?',null);all=nodes(f.render());assert.equal(all.some(n=>n.props?.children==='Copy Prompt & Close'),false);assert.ok(all.some(n=>n.props?.children==='New working draft. Is this tone right?'));oldCopy.props.onClick();await tick();assert.deepEqual(copies,['Final wording']);assert.deepEqual(f.composerWrites,[])
})

for (const change of ['discard','selection','refresh']) {
  test(`one-click send does not start after ${change} during preparation`,async()=>{
    const f=await load(),wait=deferred();let request
    f.setRequest(async(r,m,p)=>{if(m.endsWith('describe'))return {ok:true,data:description};if(m.endsWith('prepare')){request=p;return wait.promise}throw new Error('unexpected start')})
    f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick();typeMessage(f,'keep input');review(f);await tick()
    const controller=f.contributions[0].render().props.controller
    if(change==='discard')controller.discard()
    if(change==='selection')await controller.setSelection({messages:[]})
    if(change==='refresh')await controller.refreshRoute()
    wait.resolve({ok:true,data:{...golden,input_revision:request.input_revision,expected_route:request.expected_route,execution:request.execution,redacted:false}});await tick();await tick()
    assert.equal(f.requests.filter(r=>r[1].endsWith('start')).length,0)
    if(change!=='discard'){assert.equal(controller.getState().userInput,'keep input');assert.equal(controller.getState().job,null)}
  })
}

test('discard while route lookup waits prevents the prepared request from starting',async()=>{
  const f=await load(),routeWait=deferred();let hold=false
  f.setRoutes(()=>hold?routeWait.promise:Promise.resolve([f.route]))
  f.setRequest(async(r,m,p)=>{if(m.endsWith('describe'))return {ok:true,data:description};if(m.endsWith('prepare')){hold=true;return {ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}}}throw new Error('unexpected start')})
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick();typeMessage(f,'hello');review(f);await tick()
  assert.equal(f.requests.filter(r=>r[1].endsWith('prepare')).length,1);click(f,'Discard refinement');routeWait.resolve([f.route]);await tick();assert.equal(f.requests.filter(r=>r[1].endsWith('start')).length,0)
})

test('refresh retires an in-flight job and rejects its late result',async()=>{
  const f=fixture((await load()).mod),c=f.controller;await c.open();c.setInput({userInput:'keep this'});await c.send()
  const identity=f.state.job.identity;await c.refreshRoute();assert.equal(f.state.job,null)
  c.acceptStatus({ok:true,data:{identity,state:'succeeded',result:{assistant_reply:'late',candidate_prompt:'obsolete',reported_route:{provider:null,model:null},usage:null,cost:null},error:null}},identity)
  assert.deepEqual(plain(f.state.turns),[]);assert.equal(f.state.userInput,'keep this');assert.equal(f.state.candidate,'');await tick();assert.ok(f.calls.some(x=>x.method.endsWith('release')))
})

test('stale send handlers cannot send newer input or a changed route',async()=>{
  const f=await load();let desc=description
  f.setRequest(async(r,m)=>m.endsWith('describe')?{ok:true,data:desc}:{ok:false,error:{code:'busy',message:'The refiner has no available request slot.'}})
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick();typeMessage(f,'first')
  const oldInputSend=nodes(f.render()).find(n=>n.props?.['aria-label']==='Send');typeMessage(f,'newer');oldInputSend.props.onClick();await tick();assert.equal(f.requests.filter(r=>r[1].endsWith('prepare')).length,0)
  const oldRouteSend=nodes(f.render()).find(n=>n.props?.['aria-label']==='Send'),oldRouteInput=messageInput(f),controller=f.contributions[0].render().props.controller
  desc={...description,configured_route:{provider:'new',model:'route'}};await controller.refreshRoute();oldRouteSend.props.onClick();key(oldRouteInput);await tick();assert.equal(f.requests.filter(r=>r[1].endsWith('prepare')).length,0)
  review(f);await tick();assert.equal(f.requests.filter(r=>r[1].endsWith('prepare')).length,1)
})

test('failed prepare is visible and retries only on a new rendered send',async()=>{
  const f=await load();let attempts=0
  f.setRequest(async(r,m,p)=>{if(m.endsWith('describe'))return {ok:true,data:description};if(m.endsWith('prepare')){attempts++;return attempts===1?{ok:false,error:{code:'busy',message:'The refiner has no available request slot.'}}:{ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}}}if(m.endsWith('start'))return {ok:true,data:{identity:p.identity,handle:{job_id:'a'.repeat(32),result_capability:'A'.repeat(43)}}};return {ok:true,data:{released:true,abandoned:false}}})
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick();typeMessage(f,'retry me');review(f);await tick();await tick()
  assert.equal(attempts,1);assert.ok(nodes(f.render()).some(n=>n.props?.children==='The refiner has no available request slot.'));assert.equal(f.requests.filter(r=>r[1].endsWith('start')).length,0)
  review(f);await tick();assert.equal(attempts,2);assert.equal(f.requests.filter(r=>r[1].endsWith('start')).length,1)
})

test('production pane exposes one composer and no review dialog',async()=>{
  const f=await load();f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
  const all=nodes(f.render()), inputs=all.filter(n=>n.type==='textarea' || n.type?.name==='Textarea')
  assert.equal(inputs.length,1);assert.equal(inputs[0].props.placeholder,'Message the refiner…')
  assert.equal(inputs[0].props.rows,1)
  assert.equal(all.some(n=>n.props?.children==='Prepare preview'),false)
  assert.equal(all.some(n=>n.props?.children==='Review request'),false)
})

test('composer uses compact native glyphs and one solid Send accent',async()=>{
  const f=await load();f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick()
  const controls=()=>{
    const all=nodes(f.render()), row=all.find(n=>n.props?.className==='pr-row')
    return {add:nodes(row.props.children[0]).find(n=>n.props?.['aria-label']==='Add context or attachments'),input:row.props.children[1],model:nodes(row.props.children[2]).find(n=>n.props?.['aria-label']==='Refiner model for this conversation'),send:row.props.children[3],css:all.find(n=>n.type==='style').props.children}
  }
  const {add,input,model,send,css}=controls()
  for(const [button,name] of [[add,'add'],[send,'arrow-up']]) {
    assert.equal(button.props.children.type.name,'Codicon')
    assert.equal(button.props.children.props.name,name)
    assert.equal(button.props.children.props.size,'0.875rem')
  }
  assert.equal(input.type,'textarea')
  assert.ok(nodes(model).some(n=>n.type==='svg' && n.props['aria-hidden']===true))
  assert.match(css,/\.pr-route-pill\{[^}]*font-size:var\(--text-xs,\.75rem\)[^}]*font-weight:400/)
  assert.doesNotMatch(css,/\.pr-route-controls\{[^}]*max-width:/)
  assert.match(css,/\.pr-input\{[^}]*field-sizing:content/)
  assert.doesNotMatch(css,/\b[\d.]+cq[ibwh]\b/)
  assert.match(css,/\.pr-send\{[^}]*background:var\(--dt-primary\);color:var\(--dt-primary-foreground\)/)
  assert.doesNotMatch(css,/\.pr-send[^{}]*(?:hover|disabled)[^{}]*\{[^}]*\b(?:background(?:-color)?|color):/)
  assert.equal(send.props.disabled,true)
  typeMessage(f,'Ready to send');assert.equal(controls().send.props.disabled,false)
  review(f);assert.equal(controls().send.props.disabled,true)
})

test('model controller stays local and uses captured owner',async()=>{
  const f=await load();f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
  const root=nodes(f.render()).find(n=>n.type?.name==='DropdownMenu' && n.props.open===false && nodes(n).some(x=>x.props?.['aria-label']==='Refiner model for this conversation'))
  root.props.onOpenChange(true)
  const catalog=nodes(f.render()).find(n=>n.type?.name==='ModelCatalogMenu');assert.ok(catalog)
  assert.equal(catalog.props.selectionOnly,true);assert.equal(catalog.props.profile,'target');assert.equal(catalog.props.ownerConnectionId,'conn');assert.equal(catalog.props.controller.allowSpeed,false)
  assert.equal(catalog.props.controller.current.effortPending,true)
  assert.deepEqual(plain(catalog.props.controller.presetFor()),{})
  catalog.props.controller.select('other','provider');catalog.props.controller.setOptions({effort:'low'},{model:'other',provider:'provider',isActive:true})
  const labels=nodes(f.render());assert.ok(labels.some(n=>n.props?.children==='other'));assert.equal(f.contributions[0].render().props.controller.getState().execution.reasoning_effort,null)
  assert.equal(labels.find(n=>n.type?.name==='ModelCatalogMenu').props.controller.current.effortPending,true)
  await catalog.props.request('model.options',{explicit_only:true});assert.equal(f.requests.at(-1)[1],'model.options');assert.deepEqual(plain(f.requests.at(-1)[0]),f.route)
  assert.equal(f.requests.some(r=>/config|setting|preset/.test(r[1])),false)
})

test('unsupported and older SDK model catalogs fail closed without effort controls',async()=>{
  for (const options of [{selectionOnly:false},{oldSdk:true}]) {
    const f=await load(options);f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
    let all=nodes(f.render()),root=all.find(n=>n.type?.name==='DropdownMenu' && nodes(n).some(x=>x.props?.['aria-label']==='Refiner model for this conversation'))
    assert.equal(all.find(n=>n.props?.['aria-label']==='Refiner model for this conversation').props.disabled,true)
    root.props.onOpenChange(true);all=nodes(f.render());assert.equal(all.some(n=>n.type?.name==='ModelCatalogMenu'),false);assert.equal(all.some(n=>n.props?.children==='Use configured refiner'),false)
    assert.equal(all.some(n=>n.props?.['aria-label']==='Reasoning effort for this conversation'),false)
    assert.equal(f.contributions[0].render().props.controller.getState().execution.reasoning_effort,null)
  }
})

test('revoked catalog capability fences stale handlers and unmounts controls',async()=>{
  const f=await load();f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
  let all=nodes(f.render()),root=all.find(n=>n.type?.name==='DropdownMenu' && nodes(n).some(x=>x.props?.['aria-label']==='Refiner model for this conversation'));root.props.onOpenChange(true)
  all=nodes(f.render());const catalog=all.find(n=>n.type?.name==='ModelCatalogMenu'),reset=all.find(n=>n.props?.children==='Use configured refiner'),controller=f.contributions[0].render().props.controller,before=plain(controller.getState().execution),count=f.requests.length
  f.setSelectionOnly(false);root.props.onOpenChange(true);catalog.props.controller.select('other','provider');catalog.props.controller.applyPreset({effort:'low'},{model:'other',provider:'provider'});catalog.props.controller.setOptions({effort:'low'},{model:'fixture-model',provider:'openai-codex'});reset.props.onSelect()
  await assert.rejects(catalog.props.request('model.options',{}),/model catalog unavailable/)
  all=nodes(f.render());assert.equal(all.some(n=>n.type?.name==='ModelCatalogMenu'),false);assert.equal(all.some(n=>n.props?.children==='Use configured refiner'),false);assert.deepEqual(plain(controller.getState().execution),before);assert.equal(f.requests.length,count)
})

test('unsupported controls are disabled and resize works by keyboard and pointer',async()=>{
  const f=await load();f.setRequest(async()=>({ok:true,data:{...description,execution_support:{model_override:false,reasoning_effort:false}}}));f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
  const all=nodes(f.render());assert.equal(all.find(n=>n.props?.['aria-label']==='Refiner model for this conversation').props.disabled,true);assert.equal(all.some(n=>n.props?.['aria-label']==='Reasoning effort for this conversation'),false)
  const grip=()=>nodes(f.render()).find(n=>n.props?.['aria-label']==='Resize message input').props
  f.enableEffects();let height=28
  const el={getBoundingClientRect:()=>({height})};messageInput(f).props.ref.current=el;f.flushEffects()
  grip().onKeyDown({key:'ArrowUp',preventDefault(){}});assert.equal(messageInput(f).props.style['--pr-input-height'],'48px')
  height=48;el.measure()
  grip().onPointerDown({button:0,pointerId:1,clientY:100,currentTarget:{setPointerCapture(){}},preventDefault(){}});grip().onPointerMove({pointerId:1,clientY:70})
  assert.equal(messageInput(f).props.style['--pr-input-height'],'78px')
})

test('Refine closes the active workspace, reveals an inactive one and preserves the discussion',async()=>{
  const f=await load();let sweeps=0;f.setRoutes(async()=>{sweeps++;return [f.route]});f.mod.namespace.default.register(f.ctx);await tick()
  assert.equal(f.workspaces.length,0);assert.deepEqual(f.reveals,[])
  actionButton(f).props.onClick()
  assert.equal(f.workspaces.length,1);assert.deepEqual(plain(f.workspaces[0].dock),{pane:'workspace',pos:'right'})
  await tick();typeMessage(f,'keep this');const readySweeps=sweeps,readyRequests=f.requests.length
  f.visibility.set(false);actionButton(f).props.onClick()
  assert.equal(f.workspaces.length,1);assert.equal(f.workspaces[0].closed,false);assert.deepEqual(f.reveals,['plugin-workspace:prompt-refiner'])
  actionButton(f).props.onClick();assert.equal(f.workspaces[0].closed,true)
  actionButton(f).props.onClick();assert.equal(f.workspaces.length,2);assert.equal(messageInput(f).props.value,'keep this')
  f.workspaces[0].onClose();f.workspaces[1].close();actionButton(f).props.onClick()
  assert.equal(f.workspaces.length,3);assert.equal(messageInput(f).props.value,'keep this')
  await tick();assert.equal(sweeps,readySweeps);assert.equal(f.requests.length,readyRequests)
  f.disposers[0]();assert.equal(f.workspaces[2].closed,true);actionButton(f).props.onClick();assert.equal(f.workspaces.length,3)
})

test('workspace size requests a quarter viewport and leaves a separate smaller floor',async()=>{
  const f=await load();f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick()
  const workspace=f.workspaces[0]
  assert.deepEqual([workspace.width,workspace.height,workspace.minWidth],['25vw','25vh','min(15rem, 20vw)'])
})

test('production history picker selects only checked messages and settings action navigates',async()=>{
  const f=await load();f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime')
  f.setRequest(async (route,method,params)=>method==='session.transcript'?{rows:[{row_kind:'message',role:'user',text:'selected'},{row_kind:'message',role:'assistant',text:'omitted'},{row_kind:'compaction',role:'system',text:'summary'}],next_cursor:null,reset:false}:method.endsWith('describe')?{ok:true,data:description}:{ok:true,data:{...golden,input_revision:2,redacted:false}})
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
  pick(f,'Chat context')
  click(f,'Refresh history');await tick();await tick()
  const choices=nodes(f.render()).filter(n=>n.type?.name==='Checkbox');assert.equal(choices.length,2);choices[0].props.onCheckedChange(true);await tick()
  click(f,'Done');typeMessage(f,'question');review(f)
  await tick();const call=f.requests.find(r=>r[1].endsWith('prepare'))
  assert.deepEqual(call[2].input.source_messages.map(m=>m.text),['selected']);assert.equal(call[2].session_id,undefined)
  const transcript=f.requests.find(r=>r[1]==='session.transcript');assert.equal(transcript[2].session_id,'stored');assert.equal(transcript[2].inline_images,false)
})

test('production file picker reads only chosen file and forwards selected bytes',async()=>{
  const f=await load(),reads=[]
  f.ctx.files={requestFolder:async()=>({ok:true,folder:{id:'grant',name:'folder'}}),list:async()=>({ok:true,entries:[{name:'notes.txt',path:'notes.txt',isDirectory:false},{name:'other.txt',path:'other.txt',isDirectory:false}]}),stat:async(folder,path)=>{reads.push(['stat',folder,path]);return {ok:true,exists:true,isDirectory:false,size:4}},readDataUrl:async(folder,path)=>{reads.push(['read',folder,path]);return {ok:true,url:'data:text/plain;base64,dGVzdA=='}}}
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
  pick(f,'Files');click(f,'Choose folder');await tick();await tick();click(f,'Add notes.txt');await tick();await tick()
  assert.deepEqual(reads,[['stat','grant','notes.txt'],['read','grant','notes.txt']])
  assert.ok(nodes(f.render()).some(n=>typeof n.props?.children==='string' && n.props.children.includes('notes.txt')))
  click(f,'Done');typeMessage(f,'question');review(f);await tick()
  const files=f.requests.find(r=>r[1].endsWith('prepare'))[2].input.files
  assert.equal(files.length,1);assert.equal(files[0].name,'notes.txt');assert.equal(files[0].data_base64,'dGVzdA==')
})

test('ambiguous route never reads stored draft',async()=>{
  const f=await load();let reads=0;f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime');f.setDraft(async()=>{reads++;return 'secret'});f.setRoutes(async()=>[f.route,{...f.route}])
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick();assert.equal(reads,0);assert.equal(f.requests.length,0)
})

test('selection and returned preview are isolated from caller mutation',async()=>{
  const f=fixture((await load()).mod),c=f.controller;await c.open();c.setInput({userInput:'x'})
  const selected={id:'11111111-1111-4111-8111-111111111111',role:'user',sequence:0,truncated:false,text:'original'}
  await c.setSelection({messages:[selected]});selected.text='changed';assert.equal(f.state.selection[0].text,'original');assert.ok(Object.isFrozen(f.state.selection[0]))
})

test('status rejects malformed envelopes and terminal invariants',async()=>{
  const f=fixture((await load()).mod),c=f.controller;await c.open();c.setInput({draft:'x'});c.setInput({userInput:'y'});await c.prepare();await c.send()
  const identity=f.state.job.identity, good={assistant_reply:'reply',candidate_prompt:'candidate',reported_route:{provider:null,model:null},usage:null,cost:null}
  const bad=[
    {ok:true,data:{identity,state:'pending',result:good,error:null}},
    {ok:true,data:{identity,state:'failed',result:good,error:{code:'model_failed',message:'The model request failed.'}}},
    {ok:true,data:{identity,state:'succeeded',result:good,error:{code:'model_failed',message:'The model request failed.'}}},
    {ok:true,data:{identity,state:'succeeded',result:{...good,assistant_reply:' '},error:null}},
    {ok:true,data:{identity,state:'succeeded',result:{...good,candidate_prompt:' '},error:null}},
    {ok:true,data:{identity,state:'succeeded',result:{...good,reported_route:{provider:'a'.repeat(257),model:null}},error:null}},
    {ok:true,data:{identity,state:'succeeded',result:{...good,usage:{input_tokens:1,output_tokens:0,total_tokens:1,cache_read_tokens:0,cache_write_tokens:true}},error:null}},
    {ok:true,data:{identity,state:'succeeded',result:good,error:null},extra:'bad'}
  ]
  for(const response of bad){c.acceptStatus(response,identity);assert.equal(f.state.candidate,'');assert.equal(f.state.turns.length,0);assert.ok(f.state.job)}
  c.acceptStatus({ok:true,data:{identity,state:'succeeded',result:good,error:null}},identity);assert.equal(f.state.candidate,'candidate')
})

test('describe rejects incomplete and extended data',async()=>{
  for(const data of [{configured_route:golden.expected_route},{...description,extra:true},{...description,limits:{...description.limits,max_images:4}}]){
    const f=fixture((await load()).mod,{requestProfile:async()=>({ok:true,data})});await f.controller.open();assert.equal(f.state.routeInfo,null)
  }
})

test('history cursor reset clears selected snapshots and requires refresh',async()=>{
  const f=await load();f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime')
  f.setRequest(async (r,m,p)=>m==='session.transcript'?(p.cursor?{rows:[],next_cursor:null,reset:true}:{rows:[{row_kind:'message',role:'user',text:'prior'}],next_cursor:'cursor',reset:true}):{ok:true,data:description})
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick();pick(f,'Chat context');click(f,'Refresh history');await tick();await tick()
  nodes(f.render()).find(n=>n.type?.name==='Checkbox').props.onCheckedChange(true);await tick();click(f,'Load earlier');await tick();await tick()
  assert.equal(nodes(f.render()).filter(n=>n.type?.name==='Checkbox').length,0);assert.ok(nodes(f.render()).some(n=>n.props?.children==='History changed. Refresh and select messages again.'))
})

test('oversized image header is refused before browser decoding',async()=>{
  const f=await load(),bytes=Buffer.alloc(24);Buffer.from([137,80,78,71,13,10,26,10]).copy(bytes);bytes.write('IHDR',12);bytes.writeUInt32BE(2001,16);bytes.writeUInt32BE(2000,20)
  f.ctx.files={requestFolder:async()=>({ok:true,folder:{id:'grant',name:'folder'}}),list:async()=>({ok:true,entries:[{name:'x.png',path:'x.png',isDirectory:false}]}),stat:async()=>({ok:true,exists:true,isDirectory:false,size:bytes.length}),readDataUrl:async()=>({ok:true,url:`data:image/png;base64,${bytes.toString('base64')}`})}
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick();pick(f,'Images');click(f,'Choose folder');await tick();await tick();click(f,'Add x.png');await tick();await tick()
  assert.ok(nodes(f.render()).some(n=>n.props?.children==='File unavailable, unsafe, too large or unsupported. Reselect files.'));assert.equal(f.bitmapCalls,0)
})


test('warmed stored capture reads synchronously and reaches ready with one post-draft sweep',async()=>{
  const f=await load(), events=[], wait=deferred()
  f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime')
  f.setRoutes(()=>{events.push('routes');return Promise.resolve([f.route])})
  f.setDraft(id=>{events.push(`draft:${id}`);return wait.promise})
  f.setRequest(async(route,method,params)=>{events.push(method);assert.deepEqual(plain(params),{protocol_version:2});return {ok:true,data:description}})
  f.mod.namespace.default.register(f.ctx);await tick();events.length=0
  actionButton(f).props.onClick()
  assert.deepEqual(events,['draft:stored'])
  wait.resolve('draft');await tick();await tick()
  assert.deepEqual(events,['draft:stored','routes','plugin.prompt-refiner.describe']);assert.equal(messageInput(f).props.value,'draft')
  assert.equal(f.contributions[0].render().props.controller.getState().routeState,'ready')
})

test('opening the pane cannot redirect draft capture to a different focused chat',async()=>{
  const f=await load(), reads=[]
  f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime');f.setDraft(async id=>{reads.push(id);return 'draft'})
  const open=f.host.openWorkspace
  f.host.openWorkspace=(...args)=>{f.state.focusedStoredSessionId.set('other');f.state.focusedSessionId.set('other-runtime');return open(...args)}
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick()
  assert.deepEqual(reads,[]);assert.equal(f.requests.length,0)
  assert.ok(nodes(f.render()).some(n=>n.props?.role==='alert' && n.props.children.includes('Refine again')))
})

test('one cold click opens immediately and reaches manual entry with one route sweep',async()=>{
  const f=await load(), discovery=deferred(), reads=[];let routeCalls=0
  f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime');f.setDraft(async id=>{reads.push(id);return 'secret'});f.setRoutes(()=>{routeCalls++;return discovery.promise})
  f.mod.namespace.default.register(f.ctx)
  assert.deepEqual(actionNodes(f).filter(n=>n.props?.onClick).map(n=>n.props['aria-label']),['Refine prompt'])
  assert.notEqual(actionButton(f).props.disabled,true)
  actionButton(f).props.onClick();assert.equal(f.workspaces.length,1)
  assert.ok(nodes(f.render()).some(n=>n.props?.role==='status' && n.props.children==='Loading the refiner…'))
  assert.deepEqual(reads,[]);assert.equal(f.requests.length,0)
  discovery.resolve([f.route]);await tick()
  assert.equal(routeCalls,1);assert.deepEqual(reads,[]);assert.equal(messageInput(f).props.value,'');assert.deepEqual(plain(f.requests.map(r=>r.slice(1,3))),[['plugin.prompt-refiner.describe',{protocol_version:2}]])
  assert.equal(f.contributions[0].render().props.controller.getState().routeState,'ready')
})

test('cold click does not wait for or trust an older in-flight prewarm',async()=>{
  const f=await load(), prewarm=deferred(), reads=[];let routeCalls=0
  f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime');f.setDraft(async id=>{reads.push(id);return 'secret'});f.setRoutes(()=>++routeCalls===1?prewarm.promise:Promise.resolve([f.route]))
  f.mod.namespace.default.register(f.ctx);await tick();assert.equal(routeCalls,1)
  actionButton(f).props.onClick();await tick()
  assert.equal(routeCalls,2);assert.equal(f.requests.length,1);assert.equal(f.workspaces.length,1);assert.deepEqual(reads,[]);assert.equal(messageInput(f).props.value,'')
  prewarm.resolve([{...f.route,targetProfile:'stale-target'}]);await tick()
  const controller=f.contributions[0].render().props.controller;assert.equal(controller.getState().origin.route.targetProfile,'target')
})

for (const change of ['close','owner change','owner away and back','session change','epoch change','dispose']) {
  test(`cold discovery does not read a draft or describe after ${change}`,async()=>{
    const f=await load(), discovery=deferred();let reads=0
    const owner=f.state.focusedSessionOwner.get()
    f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime');f.setDraft(async()=>{reads++;return 'secret'});f.setRoutes(()=>discovery.promise)
    f.mod.namespace.default.register(f.ctx);actionButton(f).props.onClick();assert.equal(f.workspaces.length,1)
    if (change === 'close') actionButton(f).props.onClick()
    if (change === 'owner change' || change === 'owner away and back') f.state.focusedSessionOwner.set({connectionId:'other',profile:owner.profile})
    if (change === 'owner away and back') f.state.focusedSessionOwner.set(owner)
    if (change === 'session change') f.state.focusedStoredSessionId.set('other')
    if (change === 'epoch change') f.setEpoch(2)
    if (change === 'dispose') f.disposers[0]()
    discovery.resolve([f.route]);await tick()
    assert.equal(reads,0);assert.equal(f.requests.length,0);assert.equal(messageInput(f),undefined)
  })
}

test('old-epoch warm metadata and absent owner cannot authorize a draft read',async()=>{
  const f=await load();let reads=0
  f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime');f.setDraft(async()=>{reads++;return 'secret'})
  f.mod.namespace.default.register(f.ctx);await tick();f.setEpoch(2)
  actionButton(f).props.onClick();await tick();assert.equal(reads,0);assert.equal(messageInput(f).props.value,'')
  click(f,'Discard refinement');f.workspaces[0].close();f.state.focusedSessionOwner.set(null);actionButton(f).props.onClick();await tick()
  assert.equal(reads,0);assert.equal(f.requests.length,1);assert.equal(messageInput(f),undefined)
})

for (const change of ['target mismatch','duplicate owner','removed owner']) {
  test(`post-read ${change} suppresses stored draft and describe`,async()=>{
    const f=await load(), wait=deferred();let reads=0
    f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime');f.setDraft(()=>{reads++;return wait.promise})
    f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();assert.equal(reads,1)
    const other={...f.route,targetProfile:'other'}
    f.setRoutes(async()=>change==='target mismatch'?[other]:change==='duplicate owner'?[f.route,other]:[])
    wait.resolve('secret');await tick()
    assert.equal(f.requests.length,0);assert.equal(messageInput(f),undefined)
  })
}

test('reopening during a pending draft read captures only the new click',async()=>{
  const f=await load(),wait=deferred(),reads=[];let sweeps=0
  f.state.focusedStoredSessionId.set('first');f.state.focusedSessionId.set('runtime');f.setDraft(id=>{reads.push(id);return id==='first'?wait.promise:Promise.resolve('new draft')})
  f.setRoutes(async()=>{sweeps++;return [f.route]});f.mod.namespace.default.register(f.ctx);await tick()
  actionButton(f).props.onClick();assert.deepEqual(reads,['first']);f.workspaces[0].close()
  f.state.focusedStoredSessionId.set('second');actionButton(f).props.onClick();assert.deepEqual(reads,['first','second']);await tick()
  assert.equal(messageInput(f).props.value,'new draft');assert.equal(f.requests.length,1);assert.equal(sweeps,2)
  wait.resolve('obsolete draft');await tick();assert.equal(messageInput(f).props.value,'new draft');assert.equal(f.requests.length,1);assert.equal(sweeps,2)
})

test('closing after capture preserves the draft and does not repeat a pending describe',async()=>{
  const f=await load(),describe=deferred();let sweeps=0
  f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime');f.setRequest(()=>describe.promise);f.setRoutes(async()=>{sweeps++;return [f.route]})
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick()
  assert.equal(f.requests.length,1);assert.equal(messageInput(f).props.value,'stored draft');f.workspaces[0].close()
  actionButton(f).props.onClick();assert.equal(messageInput(f).props.value,'stored draft');await tick();assert.equal(sweeps,2);assert.equal(f.requests.length,1)
  describe.resolve({ok:true,data:description});await tick();assert.equal(f.contributions[0].render().props.controller.getState().routeState,'ready')
})

test('dispose suppresses pending prewarm completion',async()=>{
  const f=await load(), wait=deferred();let reads=0
  f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime');f.setDraft(()=>{reads++;return Promise.resolve('secret')});f.setRoutes(()=>wait.promise)
  f.mod.namespace.default.register(f.ctx);f.disposers[0]();wait.resolve([f.route]);await tick()
  actionButton(f).props.onClick();await tick();assert.equal(reads,0);assert.equal(f.requests.length,0);assert.equal(f.workspaces.length,0)
})

for (const change of ['draft','history','files']) {
  test(`${change} edits during a request preserve the visible candidate and separate the stale proposal`,async()=>{
    const f=fixture((await load()).mod),c=f.controller
    await c.open();c.setInput({draft:'draft'});c.setInput({userInput:'refine'});await c.prepare();await c.send()
    const identity=f.state.job.identity, candidate=f.state.candidate
    if (change === 'draft') c.setInput({draft:'new draft'})
    if (change === 'history') await c.setSelection({messages:[{id:'11111111-1111-4111-8111-111111111111',role:'user',sequence:0,truncated:false,text:'new history'}]})
    if (change === 'files') await c.setSelection({files:[{id:'22222222-2222-4222-8222-222222222222',kind:'text',name:'new.txt',mime:'text/plain',data_base64:'bmV3'}]})
    c.acceptStatus({ok:true,data:{identity,state:'succeeded',result:{assistant_reply:'Old reply',candidate_prompt:'Old-input proposal',reported_route:{provider:null,model:null},usage:null,cost:null},error:null}},identity)
    assert.equal(f.state.candidate,candidate);assert.equal(f.state.proposal,'Old-input proposal');assert.equal(f.state.job,null)
    c.applyProposal();assert.equal(f.state.candidate,'Old-input proposal');assert.equal(f.state.prepared,null)
  })
}

for (const [code,message] of [['job_not_found','This job is unavailable.'],['service_unloaded','The refiner service is no longer available.']]) {
  test(`${code} settles locally without discarding content or automatically restarting`,async()=>{
    const calls=[]
    const f=fixture((await load()).mod,{requestProfile:async(route,method,params)=>{
      calls.push({method,params:plain(params)})
      if (method.endsWith('describe')) return {ok:true,data:description}
      if (method.endsWith('prepare')) return {ok:true,data:{...golden,input_revision:params.input_revision,expected_route:params.expected_route,execution:params.execution,redacted:false}}
      if (method.endsWith('start')) return {ok:true,data:{identity:params.identity,handle:{job_id:'a'.repeat(32),result_capability:'A'.repeat(43)}}}
      return {ok:false,error:{code,message}}
    }}),c=f.controller
    await c.open();c.setInput({draft:'draft'});c.setInput({userInput:'refine'});await c.prepare();await c.send();c.editCandidate('Keep this candidate')
    const job=f.state.job, turns=plain(f.state.turns), input=f.state.userInput
    c.acceptStatus({ok:false,error:{code,message}},job.identity);await tick()
    assert.equal(f.state.job,null);assert.equal(f.state.prepared,null);assert.equal(f.state.message,null)
    assert.equal(f.state.candidate,'Keep this candidate');assert.equal(f.state.userInput,input);assert.deepEqual(plain(f.state.turns),turns)
    assert.match(f.state.error,/previous request may have run/)
    assert.deepEqual(f.cancellations,[{queryKey:plain(job.queryKey),exact:true}]);assert.deepEqual(f.removals,[{queryKey:plain(job.queryKey),exact:true}])
    assert.equal(calls.filter(call=>call.method.endsWith('start')).length,1)
    c.acceptStatus({ok:true,data:{identity:job.identity,state:'succeeded',result:{assistant_reply:'late',candidate_prompt:'late',reported_route:{provider:null,model:null},usage:null,cost:null},error:null}},job.identity)
    assert.equal(f.state.candidate,'Keep this candidate')
    c.setInput({userInput:'Try again explicitly'});await c.prepare();assert.ok(f.state.prepared);await c.send()
    assert.ok(f.state.job);assert.equal(calls.filter(call=>call.method.endsWith('start')).length,2)
  })
}


test('stored draft prepopulates visible input without a hidden original draft',async()=>{
  const route={connectionId:'c',profile:'p',targetProfile:'t'}
  const f=fixture((await load()).mod,{captureOrigin:async()=>({route,storedId:'stored',draft:'captured text'})}),c=f.controller
  await c.open();assert.equal(f.state.userInput,'captured text');assert.equal(f.state.draft,'')
  c.setInput({userInput:'revised text'});await c.prepare()
  const input=f.calls.at(-1).params.input
  assert.equal(input.original_draft,'');assert.equal(input.user_input,'revised text')
})

test('refresh preserves model selection, discard resets without setting RPCs',async()=>{
  const f=fixture((await load()).mod),c=f.controller
  await c.open();assert.equal(f.state.routeInfo.configured_reasoning_effort,'high')
  c.setExecution({model_override:{provider:'p',model:'m'}})
  await c.refreshRoute();assert.deepEqual(plain(f.state.execution),{model_override:{provider:'p',model:'m'},reasoning_effort:null})
  c.discard();assert.deepEqual(plain(f.state.execution),{model_override:null,reasoning_effort:null})
  await c.open();assert.deepEqual(plain(f.state.execution),{model_override:null,reasoning_effort:null})
  assert.deepEqual(f.calls.map(call=>call.method),Array(3).fill('plugin.prompt-refiner.describe'))
})

test('unknown effort stays null and unsupported execution APIs are refused',async()=>{
  const unsupported={...description,configured_reasoning_effort:null,execution_support:{model_override:false,reasoning_effort:false}}
  const f=fixture((await load()).mod,{requestProfile:async()=>({ok:true,data:unsupported})}),c=f.controller
  await c.open();assert.equal(f.state.execution.reasoning_effort,null)
  c.setExecution({reasoning_effort:'low'});assert.equal(f.state.error,'Request fields or types are invalid.');assert.equal(f.state.execution.reasoning_effort,null)
  c.setExecution({model_override:{provider:'p',model:'m'}});assert.equal(f.state.execution.model_override,null)
  c.setExecution({reasoning_effort:'default'});assert.equal(f.state.error,'Request fields or types are invalid.')
  const g=fixture((await load()).mod,{requestProfile:async()=>({ok:true,data:{...unsupported,configured_reasoning_effort:'high'}})})
  await g.controller.open();assert.equal(g.state.execution.reasoning_effort,null)
})

test('trusted override supplies missing configured route but cannot borrow image attestation',async()=>{
  const calls=[],desc={...description,configured_route:null,image_eligibility:'operator_confirmed'}
  const f=fixture((await load()).mod,{requestProfile:async(r,m,p)=>{calls.push({m,p:plain(p)});return m.endsWith('describe')?{ok:true,data:desc}:{ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}}}}),c=f.controller
  await c.open();c.setExecution({model_override:{provider:'p',model:'m'}});c.setInput({userInput:'x'});await c.prepare()
  assert.deepEqual(calls.at(-1).p.expected_route,{provider:'p',model:'m'});assert.ok(f.state.prepared)
  await c.setSelection({files:[{id:'22222222-2222-4222-8222-222222222222',kind:'image',name:'x.png',mime:'image/png',data_base64:'AA=='}]});const count=calls.length
  await c.prepare();assert.equal(calls.length,count);assert.match(f.state.error,/image compatibility/)
})

test('execution validation rejects extra fields, whitespace and changed preview echo',async()=>{
  const f=fixture((await load()).mod),c=f.controller;await c.open()
  for(const values of [{unexpected:1},{model_override:{provider:' p',model:'m'}},{reasoning_effort:'HIGH'},{model_override:{provider:'p',model:'m',extra:1}}]) {c.setExecution(values);assert.equal(f.state.error,'Request fields or types are invalid.')}
  let responseExecution={model_override:null,reasoning_effort:'low'}
  const g=fixture((await load()).mod,{requestProfile:async(r,m,p)=>m.endsWith('describe')?{ok:true,data:description}:{ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:responseExecution,redacted:false}}})
  await g.controller.open();g.controller.setInput({userInput:'x'});await g.controller.prepare();assert.equal(g.state.prepared,null);assert.equal(g.state.error,'Invalid preparation response.')
  responseExecution={model_override:null,reasoning_effort:'high',extra:true};await g.controller.prepare();assert.equal(g.state.prepared,null)
})

test('route refresh and execution edits fence pending preview adoption',async()=>{
  const waiting=deferred();let desc=description
  const f=fixture((await load()).mod,{requestProfile:async(r,m,p)=>m.endsWith('describe')?{ok:true,data:desc}:waiting.promise}),c=f.controller
  await c.open();c.setInput({userInput:'x'});const pending=c.prepare();c.setExecution({model_override:{provider:'p',model:'m'}})
  waiting.resolve({ok:true,data:{...golden,input_revision:1,redacted:false}});await pending;assert.equal(f.state.prepared,null)
  const waiting2=deferred();const g=fixture((await load()).mod,{requestProfile:async(r,m,p)=>m.endsWith('describe')?{ok:true,data:desc}:waiting2.promise})
  await g.controller.open();g.controller.setInput({userInput:'x'});const pending2=g.controller.prepare();desc={...description,execution_support:{model_override:false,reasoning_effort:false}};await g.controller.refreshRoute()
  waiting2.resolve({ok:true,data:{...golden,input_revision:1,redacted:false}});await pending2;assert.equal(g.state.prepared,null)
})

test('unsupported RPC is distinguished without exposing backend messages',async()=>{
  for(const [problem,expected] of [[{code:-32601,message:'secret'},'Required Hermes plugin API is unavailable.'],[{code:-32000,message:'secret'},'Route unavailable. Reopen from the intended chat.']]){
    const f=fixture((await load()).mod,{requestProfile:async()=>{throw problem}});await f.controller.open();assert.equal(f.state.error,expected);assert.equal(f.state.error.includes('secret'),false)
  }
  const f=fixture((await load()).mod,{requestProfile:async()=>({error:{code:-32601,message:'secret'}})});await f.controller.open();assert.equal(f.state.error,'Required Hermes plugin API is unavailable.')
})

test('send preserves missing API error and recovers on refresh',async()=>{
  const f=await load();let response={error:{code:-32601,message:'private'}}
  f.setRequest(async()=>response);f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
  typeMessage(f,'my message');review(f);let all=nodes(f.render())
  assert.ok(all.some(n=>n.props?.children==='Model unavailable'));assert.ok(all.some(n=>n.props?.children==='Required Hermes plugin API is unavailable.'))
  const transcript=nodes(all.find(n=>n.type==='main'))
  assert.ok(transcript.some(n=>n.props?.children==='Refresh route'))
  assert.equal(transcript.some(n=>n.props?.children==='Refine your prompt'),false)
  await tick();all=nodes(f.render());assert.ok(all.some(n=>n.props?.children==='Required Hermes plugin API is unavailable.'));assert.equal(f.requests.filter(r=>r[1].endsWith('prepare')).length,0)
  response={ok:true,data:{...description,configured_route:null}};click(f,'Refresh route');await tick();await tick();all=nodes(f.render());assert.ok(all.some(n=>n.props?.children==='Configure the independent refiner provider and model.'))
  response={ok:true,data:description};click(f,'Refresh route');await tick();await tick();all=nodes(f.render());assert.ok(all.some(n=>n.props?.children==='fixture-model'));assert.equal(all.some(n=>n.props?.children==='Required Hermes plugin API is unavailable.'),false)
})

test('composer exposes the full model label and warns only for selected images',async()=>{
  const f=await load(), model='fixture-model-with-a-name-long-enough-to-be-truncated'
  f.setRequest(async()=>({ok:true,data:{...description,configured_route:{...description.configured_route,model}}}))
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick();typeMessage(f,'my message')
  const checkNotice = image => {
    const all=nodes(f.render()), visible=all.filter(n=>n.type!=='style').map(n=>typeof n.props?.children==='string'?n.props.children:'').join(' ')
    assert.doesNotMatch(visible,/Send uploads|charges may apply|another provider or model|Captured owner|atomic owner|"user_input"|preview_digest/)
    assert.equal(visible.includes('Images are not redacted.'),image)
    return all
  }
  const all=checkNotice(false)
  assert.ok(all.some(n=>n.props?.value==='my message'))
  const trigger=all.find(n=>n.props?.['aria-label']==='Refiner model for this conversation')
  assert.equal(trigger.props['aria-description'],model);assert.ok(all.some(n=>n.props?.title===model));assert.ok(nodes(trigger).some(n=>n.props?.children===model))
  const controller=f.contributions[0].render().props.controller
  const text={id:'22222222-2222-4222-8222-222222222222',kind:'text',name:'notes.txt',mime:'text/plain',data_base64:'eA=='}
  await controller.setSelection({files:[text]});checkNotice(false)
  await controller.setSelection({files:[text,{id:'11111111-1111-4111-8111-111111111111',kind:'image',name:'fixture.png',mime:'image/png',data_base64:'eA=='}]});checkNotice(true)
  click(f,'Remove fixture.png');await tick();checkNotice(false)
  const discard=all.find(n=>n.props?.['aria-label']==='Discard refinement');assert.equal(discard.props.variant,'ghost');assert.equal(discard.props.size,'icon-xs');assert.equal(discard.props.children.type.name,'Codicon')
})

test('unsupported workspace API reports error without opening or capturing',async()=>{
  const f=await load();delete f.host.openWorkspace;f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick()
  assert.equal(f.workspaces.length,0);assert.equal(f.requests.length,0);assert.match(f.notices[0].message,/cannot open/)
})

test('model override denial uses the safe mapped error',async()=>{
  const f=fixture((await load()).mod,{requestProfile:async(r,m)=>m.endsWith('describe')?{ok:true,data:description}:{ok:false,error:{code:'override_denied',message:'The host does not permit this model override.'}}})
  await f.controller.open();f.controller.setInput({userInput:'x'});await f.controller.prepare();assert.equal(f.state.error,'The host does not permit this model override.')
})


test('model change invalidates preview and refresh withdraws image attestation',async()=>{
  let desc={...description,image_eligibility:'operator_confirmed'}
  const f=fixture((await load()).mod,{requestProfile:async(r,m,p)=>m.endsWith('describe')?{ok:true,data:desc}:{ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}}}),c=f.controller
  await c.open();c.setInput({userInput:'x'});await c.prepare();assert.ok(f.state.prepared)
  c.setExecution({model_override:{provider:'p',model:'m'}});assert.equal(f.state.prepared,null)
  c.setExecution({model_override:null});await c.prepare();assert.ok(f.state.prepared)
  desc={...desc,image_eligibility:'not_confirmed'};await c.refreshRoute();assert.equal(f.state.prepared,null)
})

test('refreshing changed saved reasoning invalidates the preview',async()=>{
  let desc=description
  const f=fixture((await load()).mod,{requestProfile:async(r,m,p)=>m.endsWith('describe')?{ok:true,data:desc}:{ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}}}),c=f.controller
  await c.open();c.setInput({userInput:'x'});await c.prepare();assert.ok(f.state.prepared)
  desc={...desc,configured_reasoning_effort:'low'};await c.refreshRoute()
  assert.equal(f.state.prepared,null);assert.equal(f.state.routeInfo.configured_reasoning_effort,'low');assert.equal(f.state.execution.reasoning_effort,null)
})

test('busy request rejects execution edits before start acknowledgement',async()=>{
  const waiting=deferred(),calls=[]
  const f=fixture((await load()).mod,{requestProfile:async(r,m,p)=>{calls.push(m);if(m.endsWith('describe'))return {ok:true,data:description};if(m.endsWith('prepare'))return {ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}};if(m.endsWith('start')){await waiting.promise;return {ok:true,data:{identity:p.identity,handle:{job_id:'a'.repeat(32),result_capability:'A'.repeat(43)}}}};return {ok:true,data:{released:true,abandoned:false}}}}),c=f.controller
  await c.open();c.setInput({userInput:'x'});await c.prepare();const sending=c.send();c.setExecution({model_override:{provider:'p',model:'m'}});waiting.resolve();await sending;await tick()
  assert.ok(f.state.job);assert.equal(calls.includes('plugin.prompt-refiner.release'),false)
})


test('model control does not expose an effort menu',async()=>{
  const f=await load();f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
  const roots=nodes(f.render()).filter(n=>n.type?.name==='DropdownMenu')
  const model=roots.find(n=>nodes(n).some(x=>x.props?.['aria-label']==='Refiner model for this conversation'))
  const effort=roots.find(n=>nodes(n).some(x=>x.props?.['aria-label']==='Reasoning effort for this conversation'))
  assert.ok(model);assert.equal(effort,undefined)
})


test('advertised effort support cannot enable overrides',async()=>{
  const f=fixture((await load()).mod),c=f.controller
  await c.open();c.setExecution({reasoning_effort:'low'})
  assert.equal(f.state.execution.reasoning_effort,null);assert.equal(f.state.error,'Request fields or types are invalid.')
  assert.equal(f.state.routeInfo.configured_reasoning_effort,'high')
})

test('busy model selection cannot alter execution',async()=>{
  const f=await load(),wait=deferred();f.setRequest(async(r,m,p)=>{if(m.endsWith('describe'))return {ok:true,data:description};if(m.endsWith('prepare'))return {ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}};if(m.endsWith('start'))return wait.promise;return {providers:[]}})
  f.setCatalog({providers:[{slug:'other',capabilities:{'fixture-model':{reasoning:true}}}]});f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
  let all=nodes(f.render());assert.equal(all.some(n=>n.props?.['aria-label']==='Reasoning effort for this conversation'),false)
  const modelRoot=nodes(f.render()).find(n=>n.type?.name==='DropdownMenu' && nodes(n).some(x=>x.props?.['aria-label']==='Refiner model for this conversation'));modelRoot.props.onOpenChange(true)
  const staleCatalog=nodes(f.render()).find(n=>n.type?.name==='ModelCatalogMenu'),staleReset=nodes(f.render()).find(n=>n.props?.children==='Use configured refiner')
  typeMessage(f,'hello');review(f);await tick()
  all=nodes(f.render());assert.equal(all.find(n=>n.props?.['aria-label']==='Refiner model for this conversation').props.disabled,true)
  modelRoot.props.onOpenChange(true);staleCatalog.props.controller.select('other','provider');staleCatalog.props.controller.applyPreset({effort:'low'},{model:'other',provider:'provider'});staleReset.props.onSelect();await assert.rejects(staleCatalog.props.request('model.options',{}),/model catalog unavailable/)
  assert.equal(nodes(f.render()).some(n=>n.type?.name==='ModelCatalogMenu'),false);assert.equal(f.contributions[0].render().props.controller.getState().execution.model_override,null)
  wait.resolve({ok:false,error:{code:'busy',message:'The refiner has no available request slot.'}});await tick()
})

test('panel removes selected context and files before preview',async()=>{
  const f=await load();f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime')
  f.setRequest(async(r,m,p)=>m==='session.transcript'?{rows:[{row_kind:'message',role:'user',text:'remove me'}],reset:false}:m.endsWith('describe')?{ok:true,data:description}:{ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}})
  f.ctx.files={requestFolder:async()=>({ok:true,folder:{id:'g',name:'folder'}}),list:async()=>({ok:true,entries:[{name:'notes.txt',path:'notes.txt',isDirectory:false}]}),stat:async()=>({ok:true,exists:true,isDirectory:false,size:4}),readDataUrl:async()=>({ok:true,url:'data:text/plain;base64,dGVzdA=='})}
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick();pick(f,'Chat context');click(f,'Refresh history');await tick();await tick();nodes(f.render()).find(n=>n.type?.name==='Checkbox').props.onCheckedChange(true);await tick();click(f,'Done')
  pick(f,'Files');click(f,'Choose folder');await tick();await tick();click(f,'Add notes.txt');await tick();await tick();click(f,'Done')
  click(f,'Remove context');await tick();click(f,'Remove notes.txt');await tick();typeMessage(f,'hello');review(f);await tick()
  const input=f.requests.find(r=>r[1].endsWith('prepare'))[2].input;assert.deepEqual(plain(input.source_messages),[]);assert.deepEqual(plain(input.files),[])
})

test('acknowledged copy sends only candidate text, closes and clears the discussion',async()=>{
  const f=await load(),copies=[],clipboard=deferred();let sweeps=0;f.ctx.os.writeClipboard=text=>{copies.push(text);return clipboard.promise};f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime')
  f.setRoutes(async()=>{sweeps++;return [f.route]})
  f.setRequest(async(r,m,p)=>m.endsWith('describe')?{ok:true,data:description}:m.endsWith('prepare')?{ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}}:m.endsWith('start')?{ok:true,data:{identity:p.identity,handle:{job_id:'a'.repeat(32),result_capability:'A'.repeat(43)}}}:{ok:true,data:{released:true,abandoned:false}})
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick();typeMessage(f,'hello');review(f);await tick()
  const pane=f.contributions[0].render(),controller=pane.props.controller,identity=controller.getState().job.identity
  controller.acceptStatus({ok:true,data:{identity,state:'succeeded',result:{assistant_reply:'Reply',candidate_prompt:'candidate only',reported_route:{provider:null,model:null},usage:null,cost:null},error:null}},identity)
  const clickCopy=nodes(f.render()).find(n=>n.props?.children==='Copy Prompt & Close')
  assert.ok(clickCopy);clickCopy.props.onClick();clickCopy.props.onClick();await tick();assert.deepEqual(copies,['candidate only']);assert.deepEqual(f.composerWrites,[]);assert.equal(f.workspaces[0].closed,false)
  clipboard.resolve(true);await tick();assert.equal(f.workspaces[0].closed,true);assert.equal(controller.getState().origin,null);assert.equal(controller.getState().turns.length,0)
  const afterCopySweeps=sweeps,afterCopyRequests=f.requests.length
  f.setDraft(async()=> 'new draft');actionButton(f).props.onClick();await tick()
  assert.equal(messageInput(f).props.value,'new draft');assert.equal(controller.getState().candidate,'');assert.equal(controller.getState().turns.length,0)
  assert.equal(controller.getState().routeState,'ready');assert.equal(sweeps-afterCopySweeps,1);assert.deepEqual(plain(f.requests.slice(afterCopyRequests).map(r=>r.slice(1,3))),[['plugin.prompt-refiner.describe',{protocol_version:2}]])
})

for (const change of ['candidate edit and revert','input revision','close and reopen','hide and reveal','discard and reopen','dispose']) {
  test(`late clipboard success cannot clear work after ${change}`,async()=>{
    const f=await load(),clipboard=deferred();let writes=0;f.ctx.os.writeClipboard=()=>{writes++;return clipboard.promise}
    f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick()
    const controller=f.contributions[0].render().props.controller;controller.editCandidate('copy this')
    const copy=nodes(f.render()).find(n=>n.props?.children==='Copy Prompt & Close').props.onClick;copy();assert.equal(writes,1)
    if (change === 'candidate edit and revert') {controller.editCandidate('new edit');controller.editCandidate('copy this')}
    if (change === 'input revision') typeMessage(f,'new input')
    if (change === 'close and reopen') {f.workspaces[0].close();actionButton(f).props.onClick()}
    if (change === 'hide and reveal') {f.visibility.set(false);actionButton(f).props.onClick()}
    if (change === 'discard and reopen') {click(f,'Discard refinement');f.workspaces[0].close();actionButton(f).props.onClick();await tick();controller.editCandidate('copy this')}
    if (change === 'dispose') f.disposers[0]()
    const current=controller.getState();clipboard.resolve(true);await tick();assert.equal(controller.getState(),current)
    assert.equal(f.workspaces.at(-1).closed,change==='dispose')
    if (change === 'close and reopen' || change === 'discard and reopen' || change === 'dispose') {copy();assert.equal(writes,1)}
  })
}

test('final prompt is a self-sizing wrapped editor with exact copy after clearing and retyping',async()=>{
  const f=await load(),copies=[];f.ctx.os.writeClipboard=async text=>{copies.push(text);return true}
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick()
  const controller=f.contributions[0].render().props.controller,long='  Keep the exact wrapping, spacing and punctuation.\n'.repeat(23)+'\nEnd.\n'
  const editor=()=>nodes(f.render()).find(n=>n.type?.name==='Textarea')
  controller.editCandidate(long)
  assert.equal(editor().props.value,long)
  const css=nodes(f.render()).find(n=>n.type==='style').props.children
  assert.match(editor().props.className,/\bpr-final\b/)
  assert.match(css,/\.pr-final\{[^}]*field-sizing:content[^}]*max-height:calc\(20lh[^}]*overflow:hidden auto/)
  editor().props.onChange({target:{value:''}})
  assert.equal(editor().props.value,'')
  const emptyCopy=nodes(f.render()).find(n=>n.props?.children==='Copy Prompt & Close')
  assert.equal(emptyCopy.props.disabled,true);emptyCopy.props.onClick();await tick();assert.deepEqual(copies,[])
  const edited='  leading\n\ntrailing  \n'
  editor().props.onChange({target:{value:edited}})
  assert.equal(editor().props.value,edited)
  click(f,'Copy Prompt & Close');await tick();assert.deepEqual(copies,[edited]);assert.deepEqual(f.composerWrites,[])
})


test('model selection keeps saved effort and sends no override',async()=>{
  const f=await load();f.setRequest(async(r,m,p)=>m.endsWith('describe')?{ok:true,data:description}:m.endsWith('prepare')?{ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}}:{providers:[]})
  f.setCatalog({providers:[{slug:'provider',capabilities:{other:{reasoning:false}}}]});f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
  typeMessage(f,'hello')
  const controller=f.contributions[0].render().props.controller;assert.equal(controller.getState().routeInfo.configured_reasoning_effort,'high')
  const root=nodes(f.render()).find(n=>n.type?.name==='DropdownMenu' && nodes(n).some(x=>x.props?.['aria-label']==='Refiner model for this conversation'));root.props.onOpenChange(true)
  const catalog=nodes(f.render()).find(n=>n.type?.name==='ModelCatalogMenu').props.controller,row={model:'other',provider:'provider',capabilities:{reasoning:false}}
  catalog.select(row.model,row.provider);assert.equal(controller.getState().prepared,null);assert.equal(controller.getState().execution.reasoning_effort,null)
  assert.equal(nodes(f.render()).some(n=>n.props?.['aria-label']==='Reasoning effort for this conversation'),false)
  assert.equal(controller.getState().routeInfo.configured_reasoning_effort,'high')
  review(f);await tick();const call=f.requests.filter(r=>r[1].endsWith('prepare')).at(-1)
  assert.equal(call[2].execution.reasoning_effort,null);assert.deepEqual(plain(call[2].execution.model_override),{model:'other',provider:'provider'})
  assert.deepEqual(f.composerWrites,[]);assert.equal(f.requests.some(r=>/setting|preset|config/.test(r[1])),false)
})

test('selection never sets effort regardless of advertised backend support',async()=>{
  for (const supported of [false,true]) {
    const f=await load();f.setRequest(async()=>({ok:true,data:{...description,execution_support:{model_override:true,reasoning_effort:supported}}}))
    f.setCatalog({providers:[{slug:'provider',capabilities:{other:{reasoning:true}}}]});f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
    const controller=f.contributions[0].render().props.controller,root=nodes(f.render()).find(n=>n.type?.name==='DropdownMenu' && nodes(n).some(x=>x.props?.['aria-label']==='Refiner model for this conversation'));root.props.onOpenChange(true)
    const catalog=nodes(f.render()).find(n=>n.type?.name==='ModelCatalogMenu').props.controller,writes=[],setExecution=controller.setExecution
    controller.setExecution=values=>{writes.push(values);return setExecution(values)};catalog.select('other','provider')
    assert.equal(Object.hasOwn(writes[0],'reasoning_effort'),false);assert.equal(controller.getState().execution.reasoning_effort,null)
    assert.equal(controller.getState().routeInfo.configured_reasoning_effort,'high')
  }
})

test('preset and options cannot mutate temporary execution',async()=>{
  for (const supported of [true,false]) {
    const f=await load();f.setRequest(async()=>({ok:true,data:{...description,configured_reasoning_effort:supported?'high':null,execution_support:{model_override:true,reasoning_effort:supported}}}));f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
    const controller=f.contributions[0].render().props.controller,root=nodes(f.render()).find(n=>n.type?.name==='DropdownMenu' && nodes(n).some(x=>x.props?.['aria-label']==='Refiner model for this conversation'));root.props.onOpenChange(true)
    const catalog=nodes(f.render()).find(n=>n.type?.name==='ModelCatalogMenu').props.controller,row={model:'other',provider:'provider'},writes=[],setExecution=controller.setExecution
    controller.setExecution=values=>{writes.push(values);return setExecution(values)};catalog.applyPreset({effort:false},row)
    catalog.setOptions({effort:'low'},row)
    assert.equal(writes.length,0);assert.equal(controller.getState().execution.model_override,null);assert.equal(controller.getState().execution.reasoning_effort,null)
  }
})

test('configured refiner clears temporary override without mutating saved effort',async()=>{
  const f=await load();f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
  let root=nodes(f.render()).find(n=>n.type?.name==='DropdownMenu' && nodes(n).some(x=>x.props?.['aria-label']==='Refiner model for this conversation'));root.props.onOpenChange(true)
  nodes(f.render()).find(n=>n.type?.name==='ModelCatalogMenu').props.controller.select('other','provider');
  nodes(f.render()).find(n=>n.props?.children==='Use configured refiner').props.onSelect();
  const controller=f.contributions[0].render().props.controller;assert.deepEqual(plain(controller.getState().execution),{model_override:null,reasoning_effort:null});assert.equal(controller.getState().routeInfo.configured_reasoning_effort,'high')
  assert.equal(f.requests.some(r=>/setting|preset|config/.test(r[1])),false)
})

test('late model catalog is rejected when its discussion is discarded',async()=>{
  const f=await load(),wait=deferred();f.setRequest(async(r,m)=>m==='model.options'?wait.promise:{ok:true,data:description});f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick()
  let root=nodes(f.render()).find(n=>n.type?.name==='DropdownMenu' && nodes(n).some(x=>x.props?.['aria-label']==='Refiner model for this conversation'));root.props.onOpenChange(true)
  const pending=nodes(f.render()).find(n=>n.type?.name==='ModelCatalogMenu').props.request('model.options',{});await tick();click(f,'Discard refinement');wait.resolve({providers:[]});await assert.rejects(pending,/discussion ended/)
})

test('image selection renders a removable thumbnail',async()=>{
  const f=await load(),bytes=Buffer.alloc(24);Buffer.from([137,80,78,71,13,10,26,10]).copy(bytes);bytes.write('IHDR',12);bytes.writeUInt32BE(1,16);bytes.writeUInt32BE(1,20)
  f.ctx.files={requestFolder:async()=>({ok:true,folder:{id:'g',name:'folder'}}),list:async()=>({ok:true,entries:[{name:'picture.png',path:'picture.png',isDirectory:false}]}),stat:async()=>({ok:true,exists:true,isDirectory:false,size:bytes.length}),readDataUrl:async()=>({ok:true,url:`data:image/png;base64,${bytes.toString('base64')}`})}
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick();pick(f,'Images');click(f,'Choose folder');await tick();await tick();click(f,'Add picture.png');await tick();await tick();click(f,'Done')
  assert.ok(nodes(f.render()).some(n=>n.type==='img' && n.props.alt==='picture.png' && n.props.src.startsWith('data:image/png;base64,')));click(f,'Remove picture.png');await tick();assert.equal(nodes(f.render()).some(n=>n.type==='img' && n.props.alt==='picture.png'),false)
})


test('resize grip reports measured height and manual size resets on completed send',async()=>{
  const f=await load();f.state.focusedStoredSessionId.set('stored');f.state.focusedSessionId.set('runtime');f.setDraft(async()=> 'one\ntwo\nthree')
  f.setRequest(async(r,m,p)=>m.endsWith('describe')?{ok:true,data:description}:m.endsWith('prepare')?{ok:true,data:{...golden,input_revision:p.input_revision,expected_route:p.expected_route,execution:p.execution,redacted:false}}:m.endsWith('start')?{ok:true,data:{identity:p.identity,handle:{job_id:'a'.repeat(32),result_capability:'A'.repeat(43)}}}:{ok:true,data:{released:true,abandoned:false}})
  f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();await tick();f.enableEffects()
  const grip=()=>nodes(f.render()).find(n=>n.props?.['aria-label']==='Resize message input').props
  let measuredHeight=80
  const input=messageInput(f),element={getBoundingClientRect:()=>({height:measuredHeight})}
  assert.equal(input.props.value,'one\ntwo\nthree')
  input.props.ref.current=element;f.flushEffects()
  assert.equal(grip()['aria-valuenow'],80)
  grip().onKeyDown({key:'End',preventDefault(){}});typeMessage(f,'edited');f.flushEffects()
  assert.equal(messageInput(f).props.style['--pr-input-height'],'160px')
  measuredHeight=160;element.measure();assert.equal(grip()['aria-valuenow'],160)
  const controller=f.contributions[0].render().props.controller;await controller.prepare();await controller.send();const identity=controller.getState().job.identity
  controller.acceptStatus({ok:true,data:{identity,state:'succeeded',result:{assistant_reply:'done',candidate_prompt:null,reported_route:{provider:null,model:null},usage:null,cost:null},error:null}},identity)
  f.render();f.flushEffects();assert.equal(messageInput(f).props.style['--pr-input-height'],'28px')
  measuredHeight=28;element.measure();assert.equal(grip()['aria-valuenow'],28)
})


for (const failure of [false, 'truthy reply', new Error('private clipboard detail')]) {
  test(`unacknowledged clipboard write (${typeof failure}) preserves the pane and allows retry`,async()=>{
    const f=await load(),copies=[];f.ctx.os.writeClipboard=async text=>{copies.push(text);if(copies.length>1)return true;if(failure instanceof Error)throw failure;return failure}
    f.mod.namespace.default.register(f.ctx);await tick();actionButton(f).props.onClick();await tick();const controller=f.contributions[0].render().props.controller;controller.editCandidate('text only');typeMessage(f,'keep this too')
    assert.deepEqual(copies,[]);click(f,'Copy Prompt & Close');await tick()
    assert.deepEqual(copies,['text only']);assert.deepEqual(f.composerWrites,[]);assert.match(controller.getState().error,/^Clipboard unavailable/);assert.equal(controller.getState().candidate,'text only');assert.equal(messageInput(f).props.value,'keep this too');assert.equal(f.workspaces[0].closed,false)
    click(f,'Copy Prompt & Close');await tick();assert.deepEqual(copies,['text only','text only']);assert.equal(f.workspaces[0].closed,true)
  })
}
