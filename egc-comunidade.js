/*! EGC Comunidade — módulo para o site (sem dependências, usa Shadow DOM: não mexe no CSS do seu site) */
(function(g){
'use strict';
const CSS=`
.egc{--bg:#040C08;--bg2:#0B1F16;--bg3:#10261B;--line:#1E3B2C;--tx:#E4EFE9;--tx2:#8FA59A;--gold:#F04A52;--red:#ff6b6b;color:var(--tx);font:15px/1.5 Inter,system-ui,sans-serif;color-scheme:dark}
.egc *{box-sizing:border-box}
.egc button,.egc input,.egc textarea{font:inherit;color:inherit}.egc button{cursor:pointer;touch-action:manipulation}
.egc.full{position:absolute;inset:0}
.view{position:absolute;inset:0;overflow:auto;background:var(--bg)}
.ch{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 10px;background:rgba(3,10,7,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.ch h1{margin:0;font-size:20px;color:#fff;margin-right:auto}
.btn{background:none;border:1px solid var(--line);padding:7px 12px;border-radius:6px;font-weight:600;font-size:13px}
.btn.g{border-color:var(--gold);color:var(--gold)}.btn.g:hover{background:var(--gold);color:#06130D}
.btn.s{background:var(--gold);border-color:var(--gold);color:#06130D;font-weight:700;padding:9px 20px}
.btn.r{border-color:#7a3340;color:var(--red)}.btn:disabled{opacity:.5}
[hidden]{display:none!important}
@media(max-width:480px){.hm{display:none}}
.feed{max-width:520px;margin:0 auto;padding:14px 0 80px;display:grid;gap:22px}
.post{background:var(--bg2);border-block:1px solid var(--line);animation:rise .5s both}
@media(min-width:560px){.post{border:1px solid var(--line);border-radius:14px;overflow:hidden}}
@keyframes rise{from{opacity:0;transform:translateY(28px) scale(.97)}}
.ph{display:flex;align-items:center;gap:10px;padding:10px 12px}
.ring{padding:2px;border-radius:50%;background:conic-gradient(#F04A52,#FF9A9A,#A3191F,#F04A52)}
.av{overflow:hidden;width:30px;height:30px;border-radius:50%;background:#1E0E10;border:1px solid #8A2D35;color:var(--gold);display:grid;place-items:center;font-size:12px;font-weight:700;flex:none}
.ring .av{width:36px;height:36px;font-size:15px;border:2px solid var(--bg2)}
.nm b{color:#fff}.nm small{display:block;color:var(--tx2);font-size:12px;line-height:1.2}
.post.tw{display:flex;gap:12px;padding:14px 16px}.tw .ring{align-self:flex-start;flex:none}.tw .ring .av{width:42px;height:42px;font-size:17px}
.tw-b{flex:1;min-width:0}.tw-h{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.tw-h b{color:#fff;font-size:15px;overflow-wrap:anywhere}.tw-t{color:var(--tx2);font-size:14px}.tw-h .del{margin-left:auto}
.tw-x{margin:4px 0 10px;font-size:17px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--tx)}.tw-x.s{font-size:23px;line-height:1.35}
.tw .pf{padding:0}.tw-a{display:flex;gap:30px;margin-left:-6px}.tw-a .ic{display:flex;align-items:center;gap:6px;color:var(--tx2);font-size:14px;line-height:1}.tw-a .ic.on{color:#f4245e}.tw-a .ic span{min-width:8px}
.txb{padding:2px 16px 12px;font-size:16px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--tx)}.txb.s{font-size:21px;line-height:1.4;font-weight:500;padding:6px 16px 14px}.badge.imp{background:linear-gradient(135deg,#FF8A8F,#F04A52);box-shadow:0 0 8px rgba(240,74,82,.6)}.badge{background:var(--gold);color:#06130D;font-size:10px;font-weight:700;padding:0 5px;border-radius:3px;margin-left:4px}
.del{margin-left:auto;background:none;border:1px solid #7a3340;color:var(--red);font-size:12px;padding:3px 9px;border-radius:6px}
.med{position:relative;background:#000;user-select:none;-webkit-user-select:none}
.med img{display:block;width:100%;max-height:560px;object-fit:cover}
.burst{position:absolute;inset:0;margin:auto;width:96px;height:96px;color:var(--gold);opacity:0;pointer-events:none;filter:drop-shadow(0 0 16px rgba(240,74,82,.7))}
.burst svg{width:100%;height:100%;fill:currentColor}.burst.go{animation:burst .8s}
@keyframes burst{0%{opacity:0;transform:scale(.3)}25%{opacity:1;transform:scale(1.25)}60%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.1)}}
.vid{position:relative;cursor:pointer;background:#000}.vid img,.vid video{display:block;width:100%;max-height:560px;object-fit:cover}.vid video{object-fit:contain}
.vid .play{position:absolute;inset:0;margin:auto;width:60px;height:60px;border-radius:50%;background:rgba(0,0,0,.6);border:2px solid var(--gold);color:var(--gold);display:grid;place-items:center;font-size:22px;padding-left:4px}
.vid .dur{position:absolute;right:8px;bottom:8px;background:rgba(0,0,0,.75);font-size:12px;padding:1px 6px;border-radius:4px}
.vid .fs{position:absolute;top:8px;right:8px;z-index:2;background:rgba(0,0,0,.65);border:1px solid var(--gold);color:var(--gold);width:36px;height:36px;border-radius:6px;font-size:18px;line-height:1}
.vid.full{position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:#000}.vid.full video{max-height:none;height:100%}.vid.full .fs{top:calc(10px + env(safe-area-inset-top,0px));right:12px}
.pf{padding:6px 14px 14px}.acts{display:flex;gap:4px;margin-left:-6px}
.ic{background:none;border:0;color:var(--tx);padding:6px;line-height:0}
.ic svg{width:27px;height:27px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round}
.ic.on{color:var(--gold)}.ic.on svg{fill:currentColor;animation:pop .35s}
@keyframes pop{40%{transform:scale(1.4)}}
.lc{font-weight:700;color:#fff;font-size:14px;margin:0 0 4px}
.cap,.cp{margin:2px 0;font-size:14px;word-break:break-word;white-space:pre-wrap}.cap b,.cp b{color:#fff}
.more{display:block;background:none;border:0;padding:3px 0;color:var(--tx2);font-size:14px;text-align:left}
.empty,.hint{text-align:center;color:var(--tx2);padding:24px}
#sheet,#pubm{position:fixed;inset:0;z-index:65;display:none}#sheet.on,#pubm.on{display:block}
.sbk{position:absolute;inset:0;background:rgba(0,0,0,.6)}
.sp,.pm{position:absolute;left:0;right:0;bottom:0;margin:0 auto;width:min(560px,100%);height:min(78vh,640px);display:flex;flex-direction:column;background:var(--bg3);border:1px solid var(--line);border-bottom:0;border-radius:18px 18px 0 0;animation:up .3s}
.pm{height:min(92vh,760px)}
@keyframes up{from{transform:translateY(100%)}}
.sh{display:flex;align-items:center;padding:14px 16px;border-bottom:1px solid var(--line);color:#fff}.sh button{margin-left:auto;background:none;border:0;font-size:22px;line-height:1}
#slist,#pbody{overflow:auto;flex:1;padding:4px 16px}#pbody{padding:14px 16px 30px}
.cmt{display:flex;gap:10px;padding:10px 0}.ct{flex:1;font-size:14px;word-break:break-word}.ct b{color:#fff}.ct small{display:block;color:var(--tx2);font-size:12px;margin-top:2px}
.ca{display:flex;flex-direction:column;align-items:center}.ca .ic{padding:2px}.ca .ic svg{width:18px;height:18px}.ca .n{font-size:11px;color:var(--tx2);min-height:14px}.ca .x{background:none;border:0;color:var(--red);font-size:15px;padding:0}
.sf{display:flex;gap:8px;align-items:center;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line)}
.sf input{flex:1;min-width:0;background:var(--bg);border:1px solid var(--line);padding:9px 12px;border-radius:20px}
#toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);background:var(--gold);color:#06130D;font-weight:700;font-size:13px;padding:8px 16px;border-radius:20px;opacity:0;transition:.25s;pointer-events:none;z-index:90;max-width:90vw}
#toast.on{opacity:1;transform:translate(-50%,0)}
.in{width:100%;min-width:0;background:var(--bg);border:1px solid var(--line);padding:9px 10px;border-radius:8px;font-size:14px}.in:focus{outline:0;border-color:var(--gold)}
textarea.in{resize:vertical}
.card{background:var(--bg2);border:1px solid var(--line);border-radius:10px;padding:14px;margin-bottom:14px}
.card h4{margin:0 0 10px;color:var(--gold);font-size:12px;letter-spacing:.06em;text-transform:uppercase}
.card label{display:block;font-size:12px;color:var(--tx2);margin:0 0 4px}
.li{background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px;margin-bottom:10px}
.li .row{display:flex;gap:10px;align-items:flex-start}.li .row div{flex:1}.li small{color:var(--tx2)}
.li img{width:54px;height:54px;object-fit:cover;border-radius:6px}
.cf{display:flex;gap:8px;margin-top:8px}.cf input{flex:1}
#vbox{margin-top:8px}#vbox video{display:block;width:100%;max-height:240px;background:#000;border-radius:8px}
input[type=range]{width:100%;accent-color:var(--gold)}
@media (prefers-reduced-motion:reduce){.post,.sp,.pm,.ic.on svg,.burst.go{animation:none}}

/* ===== visual Natal 2.0 ===== */
.view{background:radial-gradient(ellipse 90% 40% at 50% -10%,rgba(240,74,82,.22),transparent 60%),radial-gradient(ellipse 80% 50% at 100% 100%,rgba(31,157,85,.18),transparent 60%),radial-gradient(circle at 20px 20px,rgba(255,255,255,.08) 1.5px,transparent 2px) 0 0/46px 46px,radial-gradient(circle at 5px 38px,rgba(255,255,255,.05) 1px,transparent 1.6px) 0 0/31px 31px,var(--bg)}
.view::-webkit-scrollbar{width:8px}.view::-webkit-scrollbar-thumb{background:#8a2d35;border-radius:8px}
.ch{background:linear-gradient(180deg,rgba(4,14,9,.97),rgba(4,14,9,.86));border-bottom:0;box-shadow:0 8px 24px rgba(0,0,0,.4)}
.ch::after{content:"";position:absolute;left:0;right:0;bottom:-6px;height:6px;background:repeating-linear-gradient(135deg,#fff 0 7px,#d9262b 7px 14px)}
.ch h1{font-family:Oxanium,Inter,sans-serif;font-size:23px;letter-spacing:.02em;background:linear-gradient(90deg,#fff,#ffb3b6 55%,#7be0a6);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.ch h1::before{content:"🎄 ";-webkit-text-fill-color:initial}
.btn{border-radius:999px;padding:8px 16px;transition:transform .2s,box-shadow .2s,background .2s}.btn:hover{transform:translateY(-1px)}
.btn.s{background:linear-gradient(135deg,#ff6a70,#d9262b);border-color:transparent;color:#fff;box-shadow:0 6px 18px rgba(217,38,43,.4)}
.btn.g{background:rgba(240,74,82,.08)}.btn.g:hover{color:#fff}
.feed{max-width:600px;gap:26px;padding:24px 12px 90px}
.post{position:relative;overflow:hidden;border:1px solid rgba(255,255,255,.08)!important;border-radius:22px!important;background:linear-gradient(160deg,rgba(16,50,33,.94),rgba(32,12,16,.94));box-shadow:0 14px 34px rgba(0,0,0,.45);transition:transform .25s,box-shadow .25s,border-color .25s}
.post:hover{transform:translateY(-3px);border-color:rgba(255,106,112,.55)!important;box-shadow:0 18px 40px rgba(0,0,0,.55),0 0 24px rgba(240,74,82,.2)}
.post::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;z-index:2;background:linear-gradient(90deg,#d9262b,#1f9d55,#e6b422,#d9262b,#1f9d55);background-size:300% 100%;animation:egcsl 7s linear infinite}
@keyframes egcsl{to{background-position:-300% 0}}
.post:nth-child(2){animation-delay:.08s}.post:nth-child(3){animation-delay:.16s}.post:nth-child(4){animation-delay:.24s}.post:nth-child(5){animation-delay:.32s}
.ph{padding:16px 16px 10px}
.ring{position:relative;background:conic-gradient(#ff6a70,#fff,#2ecc71,#ffd166,#ff6a70);box-shadow:0 0 14px rgba(240,74,82,.55)}
.ring::before{content:"";position:absolute;top:-13px;left:-8px;width:26px;height:22px;z-index:3;background:var(--hat) center/contain no-repeat;transform:rotate(-15deg);pointer-events:none}
.nm b{font-size:15px}
.txb{font-size:17px;padding:4px 18px 14px}.txb.s{font-size:23px}
.tw-x{font-size:17px}
.med,.vid{border-radius:14px;overflow:hidden;margin:0 12px;background:#020805;box-shadow:0 8px 22px rgba(0,0,0,.5)}
.pf{padding:10px 18px 16px}
.ic{transition:transform .2s,color .2s}.ic:hover{transform:scale(1.15);color:#fff}
.ic.on{color:#ff4d6d}.ic.on svg{filter:drop-shadow(0 0 8px rgba(255,77,109,.75))}
.lc{color:#ffd9d9}
.badge.imp{border-radius:999px;padding:1px 8px;font-size:11px}
.sp,.pm{background:linear-gradient(180deg,#10261b,#0a1a12);border:1px solid #8a2d35;border-bottom:0;border-radius:26px 26px 0 0;box-shadow:0 -14px 50px rgba(0,0,0,.6)}
.sh{font-family:Oxanium,Inter,sans-serif;font-size:17px}
.sf input{border-radius:999px;background:#07140d;transition:border-color .2s,box-shadow .2s}
.sf input:focus{outline:0;border-color:#ff6a70;box-shadow:0 0 0 3px rgba(240,74,82,.25)}
.cmt{border-bottom:1px dashed rgba(255,255,255,.07)}
.empty,.hint{padding:46px 24px;font-size:16px}.empty::before{content:"⛄";display:block;font-size:52px;margin-bottom:10px}
#toast{background:linear-gradient(135deg,#ff6a70,#d9262b);color:#fff;box-shadow:0 8px 24px rgba(217,38,43,.45)}
@media(prefers-reduced-motion:reduce){.post::before{animation:none}}
`;
const HEART='<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-9.7-10C1.1 7.6 3.2 4.5 6.4 4.5c2.1 0 3.8 1.2 5.6 3.2 1.8-2 3.5-3.2 5.6-3.2 3.2 0 5.3 3.1 4.1 6.5C20 15.8 12 21 12 21z"/></svg>';
const BUBBLE='<svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-12.2 7.5L3 20.5l1.6-5.4A8.4 8.4 0 1 1 21 11.5z"/></svg>';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const LANG=()=>document.documentElement.lang==='en'?'en':'pt';
const TX={
pt:{oops:'Algo deu errado',like:'Curtir',comment:'Comentar',like1:'curtida',likesN:'curtidas',viewAll:n=>`Ver todos os ${n} comentários`,addCmt:'Adicione um comentário...',del:'Apagar',photoAlt:'Foto publicada',thumbAlt:'Miniatura do vídeo',noPosts:'Nenhuma publicação ainda.',loginToCmt:'Entre para comentar',likeCmt:'Curtir comentário',delCmt:'Apagar comentário',noCmts:'Ainda não há comentários. Seja o primeiro!',fullscreen:'Tela cheia',loading:'Carregando...',backSite:'Voltar ao site',community:'Comunidade',publish:'Publicar',publishPlus:'+ Publicar',comments:'Comentários',close:'Fechar',emperor:'IMPERADOR',now:'agora',ago:(n,u)=>`há ${n} ${u}`},
en:{oops:'Something went wrong',like:'Like',comment:'Comment',like1:'like',likesN:'likes',viewAll:n=>`View all ${n} comments`,addCmt:'Add a comment...',del:'Delete',photoAlt:'Published photo',thumbAlt:'Video thumbnail',noPosts:'No posts yet.',loginToCmt:'Log in to comment',likeCmt:'Like comment',delCmt:'Delete comment',noCmts:'No comments yet. Be the first!',fullscreen:'Fullscreen',loading:'Loading...',backSite:'Back to site',community:'Community',publish:'Post',publishPlus:'+ Post',comments:'Comments',close:'Close',emperor:'EMPEROR',now:'now',ago:(n,u)=>`${n} ${u} ago`}
};
const $t=k=>TX[LANG()][k];
const fmt=t=>new Date(t).toLocaleString(LANG()==='en'?'en-US':'pt-BR',{dateStyle:'short',timeStyle:'short'});
const rel=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?$t('now'):m<60?$t('ago')(m,'min'):m<1440?$t('ago')(Math.round(m/60),'h'):$t('ago')(Math.round(m/1440),'d')};
const plural=(n,a,b)=>n+' '+(n===1?a:b);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(x,a,b)=>clamp((x-a)/(b-a));
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const blobURL=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b)});

let loaded=false,cfg,api,posts=[],open=null,host,R,cv,ctx,siteEl,W=0,H=0,p=0,busy=false,origin={x:0,y:0},siteOff={x:0,y:0},BH=[],small=false,lists=[],prevOverflow='',toastH;
const user=()=>(cfg.user&&cfg.user())||null;
const isAdm=()=>!!(user()&&user().isAdmin);
const canPost=()=>{const u=user();return !!u&&(u.isAdmin||u.member===true)};
const mine=x=>isAdm()||(!!user()&&x.by===user().name);
const PAPEIS=[[/patrick/i,'STAFF'],[/wolf/i,'IMPERADOR']];
const papel=n=>{const p=PAPEIS.find(r=>r[0].test(n||''));return p?p[1]:''};
const foto=n=>{const u=user();if(u&&u.pic&&n===u.name)return u.pic;return(window.egcPic&&window.egcPic(n))||''};
const avh=n=>{const p=foto(n);return p?`<img src="${esc(p)}" alt="" referrerpolicy="no-referrer" style="width:100%;height:100%;border-radius:50%;object-fit:cover">`:esc((n||'?')[0])};
const bdg=n=>papel(n)?`<span class="badge ${papel(n)==='IMPERADOR'?'imp':''}">${papel(n)==='IMPERADOR'?$t('emperor'):papel(n)}</span>`:'';
const liked=a=>!!user()&&a.likes.includes(user().name);
const find=id=>posts.find(x=>x.id==id);
function toast(m){if(!R)return;const t=R.querySelector('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastH);toastH=setTimeout(()=>t.classList.remove('on'),2200)}
const LM=()=>(LANG()==='en'&&cfg.loginMessageEn)||cfg.loginMessage;
function need(){const u=user();if(!u)toast(LM());return u}
async function safe(fn){try{return await fn()}catch(e){toast(e.message||$t('oops'));return null}}

/* ---------- Adaptadores de dados ---------- */
function localApi(key){
  key=key||'egc-community';
  let db=[];try{db=JSON.parse(localStorage.getItem(key)||'[]')}catch(e){}
  let nid=Date.now(),cid=Date.now();
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(db.map(x=>x.vid&&/^blob:/.test(x.vid.url)?Object.assign({},x,{vid:null}):x)))}catch(e){}};
  const me=()=>(user()||{}).name;const cp=x=>JSON.parse(JSON.stringify(x));
  const tog=(a,n)=>{const i=a.likes.indexOf(n);i<0?a.likes.push(n):a.likes.splice(i,1)};
  const P=id=>db.find(x=>x.id==id);
  return{
    async list(){return cp(db)},
    async create(o){
      const x={id:nid++,by:me(),txt:o.txt||'',img:o.image?await blobURL(o.image):'',vid:null,t:Date.now(),likes:[],cm:[]};
      if(o.video)x.vid={url:URL.createObjectURL(o.video),poster:o.poster?await blobURL(o.poster):'',s:o.start,e:o.end};
      db.unshift(x);save();return cp(x)},
    async remove(id){db=db.filter(x=>x.id!=id);save();return{ok:1}},
    async like(id){const x=P(id);tog(x,me());save();return cp(x)},
    async comment(id,txt){const x=P(id);x.cm.push({id:cid++,by:me(),adm:isAdm(),txt,t:Date.now(),likes:[]});save();return cp(x)},
    async removeComment(id,c){const x=P(id);x.cm=x.cm.filter(k=>k.id!=c);save();return cp(x)},
    async likeComment(id,c){const x=P(id);tog(x.cm.find(k=>k.id==c),me());save();return cp(x)}
  };
}
function httpApi(base){
  const H=(x)=>{const h=Object.assign({},x||{}),u=user(),k=localStorage.getItem('egc-admin-token');if(u)h['x-user-name']=encodeURIComponent(u.name);if(k)h['x-admin-token']=k;return h};
  const call=async(m,url,body)=>{
    const r=await fetch(base+url,{method:m,credentials:'include',headers:H(body?{'content-type':'application/json'}:{}),body:body?JSON.stringify(body):undefined});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Erro '+r.status);return j};
  const up=async(blob,extra)=>{
    const r=await fetch(base+'/upload',{method:'POST',credentials:'include',headers:H(Object.assign({'content-type':blob.type||'application/octet-stream'},extra||{})),body:blob});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Falha no envio');return j};
  return{
    needsKey:true,
    list:()=>call('GET','/posts'),
    async create(o){
      let img='',vid=null;
      if(o.image)img=(await up(o.image)).url;
      if(o.video){const pu=o.poster?(await up(o.poster)).url:'';const v=await up(o.video,{'x-start':String(o.start),'x-end':String(o.end)});vid={url:v.url,poster:pu,s:v.start,e:v.end}}
      return call('POST','/posts',{txt:o.txt,img,vid})},
    remove:id=>call('DELETE','/posts/'+id),
    like:id=>call('POST',`/posts/${id}/like`),
    comment:(id,txt)=>call('POST',`/posts/${id}/comments`,{txt}),
    removeComment:(id,c)=>call('DELETE',`/posts/${id}/comments/${c}`),
    likeComment:(id,c)=>call('POST',`/posts/${id}/comments/${c}/like`)
  };
}


function supabaseApi(sb,bucket){
  bucket=bucket||'comunidade';const MAXB=50*1024*1024;
  const SEL='id,autor,txt,img,vid,criado,com_post_likes(nome),com_comments(id,autor,adm,txt,criado,com_comment_likes(nome))';
  const T=d=>new Date(d).getTime();
  const mapP=r=>({id:r.id,by:r.autor,txt:r.txt||'',img:r.img||'',vid:r.vid||null,t:T(r.criado),likes:(r.com_post_likes||[]).map(l=>l.nome),
    cm:(r.com_comments||[]).slice().sort((a,b)=>T(a.criado)-T(b.criado)).map(c=>({id:c.id,by:c.autor,adm:!!c.adm,txt:c.txt,t:T(c.criado),likes:(c.com_comment_likes||[]).map(l=>l.nome)}))});
  const ok=r=>{if(r.error)throw new Error(r.error.message||'Erro');return r.data};
  const one=async id=>mapP(ok(await sb.from('com_posts').select(SEL).eq('id',id).single()));
  const uid=async()=>{const r=await sb.auth.getUser();const u=r.data&&r.data.user;if(!u)throw new Error(LM());return u.id};
  const nm=()=>(user()||{}).name||'?';
  const extOf=(b,n)=>{const m=(b.type||'').split('/')[1];if(m)return m.replace('quicktime','mov').replace('jpeg','jpg');const e=/\.(\w+)$/.exec(n||'');return e?e[1].toLowerCase():'bin'};
  const up=async(blob,name)=>{
    if(blob.size>MAXB)throw new Error('Arquivo grande demais (máx. 50 MB)');
    const path=(crypto.randomUUID?crypto.randomUUID():Date.now()+''+Math.random().toString(16).slice(2))+'.'+extOf(blob,name);
    const r=await sb.storage.from(bucket).upload(path,blob,{contentType:blob.type||undefined,cacheControl:'31536000'});
    if(r.error)throw new Error(r.error.message||'Falha no envio');
    return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  };
  const pathOf=u=>{const k='/'+bucket+'/',i=(u||'').indexOf(k);return i<0?null:u.slice(i+k.length)};
  async function toggle(table,col,id){
    const me=await uid();
    const ex=ok(await sb.from(table).select(col).eq(col,id).eq('user_id',me));
    if(ex&&ex.length)ok(await sb.from(table).delete().eq(col,id).eq('user_id',me));
    else{const row={nome:nm(),user_id:me};row[col]=id;ok(await sb.from(table).insert(row))}
  }
  return{
    async list(){return ok(await sb.from('com_posts').select(SEL).order('criado',{ascending:false})).map(mapP)},
    async create(o){
      let img='',vid=null;
      if(o.image)img=await up(o.image);
      if(o.video){const poster=o.poster?await up(o.poster):'';const url=await up(o.video,o.video.name);vid={url,poster,s:o.start,e:o.end}}
      const r=ok(await sb.from('com_posts').insert({autor:nm(),txt:o.txt||'',img,vid}).select('id').single());
      return one(r.id)},
    async remove(id){
      const p=ok(await sb.from('com_posts').select('img,vid').eq('id',id).single());
      ok(await sb.from('com_posts').delete().eq('id',id));
      const files=[p.img,p.vid&&p.vid.url,p.vid&&p.vid.poster].map(pathOf).filter(Boolean);
      if(files.length)sb.storage.from(bucket).remove(files).catch(()=>{});
      return{ok:1}},
    async like(id){await toggle('com_post_likes','post_id',id);return one(id)},
    async comment(id,txt){ok(await sb.from('com_comments').insert({post_id:id,autor:nm(),txt}));return one(id)},
    async removeComment(id,c){ok(await sb.from('com_comments').delete().eq('id',c));return one(id)},
    async likeComment(id,c){await toggle('com_comment_likes','comment_id',c);return one(id)}
  };
}

/* ---------- Feed ---------- */
function foot(x){
  const n=x.cm.length;
  if(!x.img&&!x.vid)return `<div class="tw-a"><button class="ic" data-cmt="${x.id}" aria-label="${$t('comment')}">${BUBBLE}<span>${n||''}</span></button><button class="ic ${liked(x)?'on':''}" data-lk="${x.id}" aria-label="${$t('like')}">${HEART}<span>${x.likes.length||''}</span></button></div>`;
  return `<div class="acts"><button class="ic ${liked(x)?'on':''}" data-lk="${x.id}" aria-label="${$t('like')}">${HEART}</button><button class="ic" data-cmt="${x.id}" aria-label="${$t('comment')}">${BUBBLE}</button></div>
  <div class="lc">${plural(x.likes.length,$t('like1'),$t('likesN'))}</div>
  ${x.txt&&(x.img||x.vid)?`<p class="cap"><b>${esc(x.by)}</b> ${esc(x.txt)}</p>`:''}
  ${n>2?`<button class="more" data-cmt="${x.id}">${$t('viewAll')(n)}</button>`:''}
  ${x.cm.slice(-2).map(c=>`<p class="cp"><b>${esc(c.by)}</b> ${esc(c.txt)}</p>`).join('')}
  <button class="more" data-cmt="${x.id}">${$t('addCmt')}</button>`;
}
function renderFeed(anim){
  R.querySelector('#feed').innerHTML=posts.length?posts.map((x,i)=>{const dl=anim?`animation-delay:${i*.12+.1}s`:'animation:none';
    if(!x.img&&!x.vid)return `<article class="post tw" data-post="${x.id}" style="${dl}"><span class="ring"><span class="av">${avh(x.by)}</span></span><div class="tw-b"><div class="tw-h"><b>${esc(x.by)}</b>${bdg(x.by)}<span class="tw-t">· ${rel(x.t)}</span>${mine(x)?`<button class="del" data-del="${x.id}">${$t('del')}</button>`:''}</div><div class="tw-x${(x.txt||'').length<=90?' s':''}">${esc(x.txt)}</div><div class="pf">${foot(x)}</div></div></article>`;
    return (`<article class="post" data-post="${x.id}" style="${dl}">
    <div class="ph"><span class="ring"><span class="av">${avh(x.by)}</span></span><div class="nm"><div><b>${esc(x.by)}</b>${bdg(x.by)}</div><small>${rel(x.t)}</small></div>${mine(x)?`<button class="del" data-del="${x.id}">${$t('del')}</button>`:''}</div>
    ${x.img?`<div class="med" data-m="${x.id}"><img src="${esc(x.img)}" alt="${$t('photoAlt')}" loading="lazy"><span class="burst">${HEART}</span></div>`:''}
    ${x.vid?`<div class="vid" data-v="${x.id}"><img src="${esc(x.vid.poster)}" alt="${$t('thumbAlt')}"><span class="play">▶</span><span class="dur">${fm(x.vid.e-x.vid.s)}</span></div>`:''}
    <div class="pf">${foot(x)}</div></article>`);}).join(''):'<p class="empty">'+$t('noPosts')+'</p>';
  R.querySelector('#pub').hidden=!canPost();
}
function updPost(x){const el=R.querySelector(`[data-post="${x.id}"] .pf`);if(el)el.innerHTML=foot(x)}
function setPost(x){if(!x)return;posts=posts.map(k=>k.id==x.id?x:k);updPost(x);if(open==x.id)renderSheet();refreshLists()}
function refreshLists(){lists=lists.filter(f=>f());}

/* ---------- Comentários ---------- */
function openSheet(id){open=id;R.querySelector('#sheet').classList.add('on');renderSheet();const l=R.querySelector('#slist');l.scrollTop=1e6}
function closeSheet(){open=null;R.querySelector('#sheet').classList.remove('on')}
function renderSheet(){
  const x=find(open);if(!x)return closeSheet();const me=user();
  R.querySelector('#sav').textContent=me?me.name[0]:'?';
  R.querySelector('#sin').placeholder=me?$t('addCmt'):$t('loginToCmt');
  R.querySelector('#sin').disabled=!me;
  R.querySelector('#slist').innerHTML=x.cm.length?x.cm.map(c=>`<div class="cmt"><span class="av">${avh(c.by)}</span><div class="ct"><b>${esc(c.by)}</b>${papel(c.by)?bdg(c.by):c.adm?'<span class="badge">ADM</span>':''} ${esc(c.txt)}<small>${rel(c.t)}</small></div>
    <div class="ca"><button class="ic ${liked(c)?'on':''}" data-cl="${x.id}.${c.id}" aria-label="${$t('likeCmt')}">${HEART}</button><span class="n">${c.likes.length||''}</span>${me&&(me.isAdmin||c.by===me.name)?`<button class="x" data-cd="${x.id}.${c.id}" aria-label="${$t('delCmt')}">×</button>`:''}</div></div>`).join(''):'<p class="empty">'+$t('noCmts')+'</p>';
}
async function sendC(){
  const inp=R.querySelector('#sin'),v=inp.value.trim();if(!v||!need())return;inp.value='';
  const x=await safe(()=>api.comment(open,v));if(x){setPost(x);R.querySelector('#slist').scrollTop=1e6}else inp.value=v;
}
async function likePost(x,force){
  const u=need();if(!u)return;const had=x.likes.includes(u.name);if(force&&had)return;
  x.likes=had?x.likes.filter(n=>n!==u.name):x.likes.concat(u.name);updPost(x);
  const r=await safe(()=>api.like(x.id));if(r)setPost(r);else{x.likes=had?x.likes.concat(u.name):x.likes.filter(n=>n!==u.name);updPost(x)}
}

/* ---------- Eventos do feed ---------- */
function bindOverlay(){
  R.addEventListener('click',async e=>{
    const t=e.target.closest('button')||e.target,d=t.dataset||{};
    if(t.classList.contains('fs')){const v=t.closest('.vid');
      if(v.classList.contains('full')){v.classList.remove('full');t.textContent='⛶';if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
      else{v.classList.add('full');t.textContent='✕';if(v.requestFullscreen)v.requestFullscreen().catch(()=>{})}return}
    const vd=e.target.closest('.vid');
    if(vd&&!vd.classList.contains('on')){const q=find(vd.dataset.v).vid;vd.classList.add('on');
      vd.innerHTML=`<video controls controlsList="nofullscreen" autoplay playsinline src="${esc(q.url)}#t=${q.s},${q.e}" data-s="${q.s}" data-e="${q.e}"></video><button class="fs" type="button" aria-label="${$t('fullscreen')}">⛶</button>`;
      vd.firstChild.play().catch(()=>{});return}
    if(t.id==='back')return play(0);
    if(t.id==='pub')return cfg.onPublish?cfg.onPublish():openPub();
    if(t.id==='px'||e.target.classList.contains('sbk'))return closePub(),closeSheet();
    if(t.id==='sx')return closeSheet();
    if(t.id==='ssend')return sendC();
    if(d.lk)return likePost(find(d.lk));
    if(d.cmt)return openSheet(+d.cmt);
    if(d.del){if(await safe(()=>api.remove(d.del))){posts=posts.filter(x=>x.id!=d.del);renderFeed();refreshLists()}return}
    if(d.cl){if(!need())return;const[a,b]=d.cl.split('.');setPost(await safe(()=>api.likeComment(a,b)));return}
    if(d.cd){const[a,b]=d.cd.split('.');setPost(await safe(()=>api.removeComment(a,b)))}
  });
  R.addEventListener('dblclick',e=>{const m=e.target.closest('.med');if(!m)return;likePost(find(m.dataset.m),true);const b=m.querySelector('.burst');b.classList.remove('go');void b.offsetWidth;b.classList.add('go')});
  R.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='sin')sendC()});
  R.addEventListener('timeupdate',e=>{const v=e.target;if(v.dataset&&v.dataset.e&&v.currentTime>=+v.dataset.e){v.pause();v.currentTime=+v.dataset.s}},true);
  R.addEventListener('play',e=>{const v=e.target;if(v.dataset&&v.dataset.e&&(v.currentTime<+v.dataset.s||v.currentTime>=+v.dataset.e))v.currentTime=+v.dataset.s},true);
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)R.querySelectorAll('.vid.full').forEach(x=>{x.classList.remove('full');x.querySelector('.fs').textContent='⛶'})});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||p<1)return;
    const fv=R.querySelector('.vid.full');
    if(fv){fv.classList.remove('full');fv.querySelector('.fs').textContent='⛶'}
    else if(R.querySelector('#pubm').classList.contains('on'))closePub();
    else if(R.querySelector('#sheet').classList.contains('on'))closeSheet();
    else play(0);
  });
}
function openPub(){const m=R.querySelector('#pubm');m.classList.add('on');if(!m.dataset.ok){m.dataset.ok=1;composer(R.querySelector('#pbody'))}}
function closePub(){R.querySelector('#pubm').classList.remove('on')}

/* ---------- Compositor (admin) ---------- */
function posterBlob(url,s){return new Promise(ok=>{
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;
  const fail=()=>ok(null);v.onerror=fail;v.onloadeddata=()=>{v.currentTime=s+.1};
  v.onseeked=()=>{try{const k=Math.min(1,640/v.videoWidth),c=document.createElement('canvas');c.width=v.videoWidth*k;c.height=v.videoHeight*k;c.getContext('2d').drawImage(v,0,0,c.width,c.height);c.toBlob(b=>ok(b),'image/jpeg',.8)}catch(_){fail()}};
  setTimeout(fail,6000);
})}
function composer(box){
  let img=null,pv=null;const q=s=>box.querySelector(s),MAX=cfg.maxClip;
  const listHTML=()=>posts.filter(mine).length?posts.filter(mine).map(x=>`<div class="li"><div class="row">${x.img?`<img src="${esc(x.img)}" alt="">`:''}${x.vid&&x.vid.poster?`<img src="${esc(x.vid.poster)}" alt="">`:''}<div>${esc(x.txt||(x.vid?'(só vídeo)':'(só foto)'))}<br><small>${esc(x.by)} — ${fmt(x.t)}<br>♥ ${x.likes.length} · 💬 ${x.cm.length}</small></div><button class="btn r" data-del="${x.id}">Apagar</button></div>
    ${x.cm.map(c=>`<div style="font-size:13px;color:var(--tx2);margin-top:6px;border-left:2px solid #8A2D35;padding-left:8px"><b style="color:var(--tx)">${esc(c.by)}:</b> ${esc(c.txt)} <button class="btn r" style="float:right;padding:0 7px" data-dc="${x.id}.${c.id}">×</button></div>`).join('')}
    <div class="cf"><input class="in" data-ci="${x.id}" placeholder="Comentar como ADM..."><button class="btn g" data-cs="${x.id}">Comentar</button></div></div>`).join(''):'<p class="hint">Nada publicado ainda.</p>';
  box.innerHTML=`${api.needsKey?`<div class="card" id="keybox"><h4>Chave de administrador</h4><div class="cf"><input class="in" id="key" type="password" placeholder="Cole a chave do servidor"><button class="btn g" id="savekey">Salvar</button></div></div>`:''}
   <div class="card"><h4>Nova publicação</h4>
   <label>O que está acontecendo?</label><textarea id="cap" class="in" rows="5" maxlength="1000" placeholder="Escreva aqui..." style="font-size:16px"></textarea>
   <label style="margin-top:10px">Adicionar foto ou vídeo (opcional). Vídeo: até ${fm(MAX)}; se for maior, você escolhe o trecho.</label><input type="file" id="ph" class="in"><div id="vbox"></div>
   <p style="margin:12px 0 0"><button class="btn s" id="go">Publicar</button> <small id="msg" style="color:var(--tx2);margin-left:6px"></small></p></div>
   <div class="card"><h4>Já publicadas</h4><div id="plist"></div></div>`;
  const msg=t=>q('#msg').textContent=t,fill=()=>{if(!box.isConnected)return false;q('#plist').innerHTML=listHTML();return true};
  lists.push(fill);fill();
  if(api.needsKey&&localStorage.getItem('egc-admin-token'))q('#keybox').hidden=true;
  function video(f){
    const url=URL.createObjectURL(f),vb=q('#vbox');msg('Carregando vídeo...');
    vb.innerHTML='<video controls playsinline preload="metadata"></video><div id="tr"></div>';const v=vb.firstChild;
    v.onerror=()=>{pv=null;vb.innerHTML='';msg('Não consegui abrir este vídeo. Tente em MP4.')};
    v.onloadedmetadata=()=>{
      const d=v.duration;let s=0,en=Math.min(d,MAX);pv={file:f,url,s,e:en};
      const done=()=>{pv.s=s;pv.e=en;msg('Vídeo pronto ✓ trecho '+fm(s)+' a '+fm(en)+' ('+fm(en-s)+')')};done();
      v.ontimeupdate=()=>{if(v.currentTime>=en){v.pause();v.currentTime=s}};
      if(d<=MAX)return;
      q('#tr').innerHTML=`<p class="hint" style="padding:8px 0 0;text-align:left">Esse vídeo tem ${fm(d)}. O máximo é ${fm(MAX)}, então escolha o trecho:</p><label>Início</label><input type="range" id="rs" min="0" max="${d}" step="0.1" value="0"><label>Fim</label><input type="range" id="re" min="0" max="${d}" step="0.1" value="${en}">`;
      const rs=q('#rs'),re=q('#re');
      const upd=w=>{s=+rs.value;en=+re.value;
        if(w==='s'){if(en<s+1)en=Math.min(d,s+1);if(en-s>MAX)en=s+MAX}else{if(s>en-1)s=Math.max(0,en-1);if(en-s>MAX)s=en-MAX}
        rs.value=s;re.value=en;done();v.currentTime=w==='s'?s:Math.max(s,en-3)};
      rs.oninput=()=>upd('s');re.oninput=()=>upd('e');
    };v.src=url;
  }
  box.addEventListener('change',async e=>{
    if(e.target.id!=='ph')return;const f=e.target.files[0];img=null;pv=null;q('#vbox').innerHTML='';if(!f)return;
    if(f.type.startsWith('video/')||/\.(mp4|mov|webm|mkv|3gp|m4v)$/i.test(f.name))return video(f);
    msg('Carregando '+f.name+'...');
    try{const im=window.createImageBitmap?await createImageBitmap(f):await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(f)});
      const k=Math.min(1,1280/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      img=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.82));msg('Foto pronta ✓ ('+f.name+')');
    }catch(err){msg('Não consegui abrir "'+f.name+'". Se for HEIC, converta para JPG ou PNG.')}
  });
  box.addEventListener('click',async e=>{
    e.stopPropagation();
    const t=e.target.closest('button')||e.target,d=t.dataset||{};
    if(t.id==='savekey'){localStorage.setItem('egc-admin-token',q('#key').value.trim());q('#keybox').hidden=true;return}
    if(d.del){if(await safe(()=>api.remove(d.del))){posts=posts.filter(x=>x.id!=d.del);if(R)renderFeed();refreshLists()}return}
    if(d.dc){const[a,b]=d.dc.split('.');return setPost(await safe(()=>api.removeComment(a,b)))}
    if(d.cs){const i=box.querySelector(`[data-ci="${d.cs}"]`),v=i.value.trim();if(v){const x=await safe(()=>api.comment(d.cs,v));if(x){setPost(x)}}return}
    if(t.id!=='go')return;
    const txt=q('#cap').value.trim(),file=q('#ph').files[0];
    if(file&&!img&&!pv)return msg('A mídia ainda não carregou ou não foi aceita.');
    if(!txt&&!img&&!pv)return msg('Escreva algo ou escolha uma foto/vídeo.');
    t.disabled=true;msg(pv?'Enviando vídeo... pode demorar':'Publicando...');
    try{
      const o={txt,image:img};if(pv){o.video=pv.file;o.start=pv.s;o.end=pv.e;o.poster=await posterBlob(pv.url,pv.s)}
      const x=await api.create(o);posts.unshift(x);if(R)renderFeed();refreshLists();try{if(cfg.onPost)cfg.onPost(x)}catch(e){}
      q('#cap').value='';q('#ph').value='';q('#vbox').innerHTML='';img=null;pv=null;msg('Publicado ✓');
    }catch(err){msg(err.message||'Falha ao publicar')}finally{t.disabled=false}
  });
  box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.ci)box.querySelector(`[data-cs="${e.target.dataset.ci}"]`).click()});
}

/* ---------- Buraco negro ---------- */
function glow(x,y,r,lw,a,blur){ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,TAU);
  if(small){ctx.lineWidth=lw+blur*.7;ctx.strokeStyle=`rgba(240,74,82,${a*.2})`;ctx.stroke();ctx.lineWidth=lw;ctx.strokeStyle=`rgba(255,120,125,${a})`;ctx.stroke();return}
  ctx.lineWidth=lw;ctx.strokeStyle=`rgba(255,120,125,${a})`;ctx.shadowColor='#F04A52';ctx.shadowBlur=blur;ctx.stroke();ctx.shadowBlur=0}
function fx(p,t,back){
  const D=Math.hypot(W,H),mv=ease(seg(p,.18,.62)),cx=lerp(origin.x,W/2,mv),cy=lerp(origin.y,H/2,mv);
  let Rr;if(p<.18)Rr=2+ease(seg(p,0,.18))*30;else if(p<.7)Rr=32+ease(seg(p,.18,.7))*(small?28:36);else Rr=(small?60:68)+Math.pow(seg(p,.7,.9),2)*D*.8;
  const fade=1-seg(p,.7,.88);
  const part=front=>{for(const s of BH){const ang=s.a+t*2.4/Math.pow(s.d,1.5),sn=Math.sin(ang);if((sn>=0)!==front)continue;
    const x=cx+Math.cos(ang)*s.d*Rr,y=cy+sn*s.d*Rr*.26,k=1-(s.d-1.15)/3.3,sz=s.w*(.8+Math.min(Rr,110)/55),al=fade*(.3+.7*k);
    ctx.globalAlpha=al;ctx.fillStyle=k>.65?'#FFD0D0':s.c>.5?'#F04A52':'#9E1B22';ctx.fillRect(x-sz/2,y-sz/2,sz,sz)}ctx.globalAlpha=1};
  const gr=ctx.createRadialGradient(cx,cy,Rr*.9,cx,cy,Rr*2.4);gr.addColorStop(0,`rgba(240,74,82,${.45*fade})`);gr.addColorStop(1,'rgba(240,74,82,0)');
  if(fade>.01){const g2=Rr*2.4;ctx.fillStyle=gr;ctx.fillRect(cx-g2,cy-g2,g2*2,g2*2)}part(false);
  ctx.beginPath();ctx.arc(cx,cy,Rr,0,TAU);ctx.fillStyle='#000';ctx.fill();glow(cx,cy,Rr,Math.max(1.5,Rr*.035),fade*.95,18);part(true);
  const w=seg(p,.78,1);if(w>0&&w<1)glow(W/2,H/2,ease(w)*D*.7,6*(1-w)+1,Math.sin(w*Math.PI),30);
  const e=ease(seg(p,.12,.7));
  if(back)return{sx:W/2,sy:H/2,hx:cx,hy:cy,cT:`scale(${1-.94*e}) rotate(${e*70}deg)`,cO:1-seg(p,.35,.72),hO:seg(p,.8,.93),hT:`scale(${1.1-.1*ease(seg(p,.8,1))})`,cvO:1-seg(p,.9,1)};
  return{ox:cx,oy:cy,hT:`scale(${1-.94*e}) rotate(${e*70}deg)`,hO:1-seg(p,.35,.72),cO:seg(p,.8,.93),cT:`scale(${1.1-.1*ease(seg(p,.8,1))})`,cvO:1-seg(p,.9,1)};
}
function apply(o){
  const hO=o.hO==null?1:o.hO,cO=o.cO||0;
  if(siteEl){siteEl.style.transformOrigin=`${(o.sx!=null?o.sx:o.ox==null?origin.x:o.ox)+siteOff.x}px ${(o.sy!=null?o.sy:o.oy==null?origin.y:o.oy)+siteOff.y}px`;siteEl.style.transform=o.hT||'';siteEl.style.opacity=hO>=1?'':hO;siteEl.style.filter='';
    siteEl.style.visibility=hO>.01?'':'hidden'}
  host.style.transformOrigin=o.hx==null?'':`${o.hx}px ${o.hy}px`;host.style.transform=o.cT||'';host.style.opacity=cO;host.style.visibility=cO>.01?'visible':'hidden';
  host.style.pointerEvents=p>.98?'auto':'none';cv.style.opacity=o.cvO==null?1:o.cvO;
}
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let dir=false;
function render(){ctx.clearRect(0,0,W,H);let o;if(reduce())o={hO:1-p,cO:p};else if(p<=0)o={hO:1,cO:0};else if(p>=1)o={hO:0,cO:1};else o=fx(dir?1-p:p,performance.now()/1000,dir);apply(o)}
function resize(){const dpr=Math.min(devicePixelRatio||1,small?1.25:2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);render()}
function play(to){
  if(busy||p===to)return;busy=true;dir=to===0;
  if(to===1){g.__egcPause=true;g.dispatchEvent(new Event('egc-pause'))}
  if(to===1)prevOverflow=document.documentElement.style.overflow,document.documentElement.style.overflow='hidden';
  const from=p,dur=reduce()?300:(small?2600:3800)*(to===0?.85:1),st=performance.now();
  (function step(now){const k=clamp((now-st)/dur);p=lerp(from,to,k);render();
    if(k<1)requestAnimationFrame(step);else{p=to;busy=false;render();
      if(to===1){R.querySelector('#view').scrollTop=0;renderFeed(true)}else{document.documentElement.style.overflow=prevOverflow;g.__egcPause=false;g.dispatchEvent(new Event('egc-resume'));closeSheet();closePub();origin.x=0;if(siteEl){siteEl.style.clipPath='';siteEl.style.willChange='';siteEl.style.transformOrigin='';siteOff={x:0,y:0}}}}})(st);
}
async function openCom(btn){
  if(busy||p===1)return;
  const b=btn.getBoundingClientRect();origin={x:b.left+b.width/2,y:b.top+b.height/2};
  if(siteEl){const r=siteEl.getBoundingClientRect();siteOff={x:-r.left,y:-r.top};siteEl.style.willChange='transform,opacity';siteEl.style.clipPath=`inset(${Math.max(0,-r.top)}px 0 ${Math.max(0,r.height+r.top-H)}px 0)`}
  R.querySelector('#feed').innerHTML='<p class="empty">'+$t('loading')+'</p>';
  play(1);
  const l=await safe(()=>api.list());if(l){posts=l;loaded=true;if(p>=1||!busy)renderFeed(true);refreshLists()}
}

/* ---------- Início ---------- */
function shellText(){
  if(!R)return;const q=x=>R.querySelector(x);
  q('#back').setAttribute('aria-label',$t('backSite'));q('#back .hm').textContent=' '+$t('backSite');
  q('.ch h1').textContent=$t('community');q('#pub').textContent=$t('publishPlus');
  q('#sheet').setAttribute('aria-label',$t('comments'));q('#sheet .sh b').textContent=$t('comments');
  q('#sx').setAttribute('aria-label',$t('close'));q('#ssend').textContent=$t('publish');
  if(!q('#sheet').classList.contains('on'))q('#sin').placeholder=$t('addCmt');
}
function init(o){
  cfg=Object.assign({site:null,openButton:null,user:()=>null,onPublish:null,maxClip:90,api:null,loginMessage:'Entre com sua conta para participar'},o||{});
  api=cfg.api||localApi();small=innerWidth<700;
  let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  BH=Array.from({length:small?170:460},()=>({a:rnd()*TAU,d:1.15+Math.pow(rnd(),1.5)*3.3,w:.5+rnd()*1.5,c:rnd()}));
  host=document.createElement('div');host.id='egc-com';host.style.cssText='position:fixed;inset:0;z-index:2147482000;visibility:hidden;opacity:0';
  R=host.attachShadow({mode:'open'});
  R.innerHTML=`<style>${CSS}</style><div class="egc full"><div class="view" id="view">
    <div class="ch"><button class="btn" id="back" aria-label="Voltar ao site">←<span class="hm"> Voltar ao site</span></button><h1>Comunidade</h1><button class="btn g" id="pub" hidden>+ Publicar</button></div>
    <div class="feed" id="feed"></div></div>
    <div id="sheet" role="dialog" aria-modal="true" aria-label="Comentários"><div class="sbk"></div><div class="sp"><div class="sh"><b>Comentários</b><button id="sx" aria-label="Fechar">×</button></div><div id="slist"></div>
      <div class="sf"><span class="av" id="sav"></span><input id="sin" placeholder="Adicione um comentário..." maxlength="300"><button class="btn s" id="ssend" style="padding:8px 14px">Publicar</button></div></div></div>
    <div id="pubm" role="dialog" aria-modal="true" aria-label="Nova publicação"><div class="sbk"></div><div class="pm"><div class="sh"><b>Painel · Comunidade</b><button id="px" aria-label="Fechar">×</button></div><div id="pbody"></div></div></div>
    <div id="toast" role="status"></div></div>`;
  document.body.appendChild(host);
  shellText();
  new MutationObserver(()=>{shellText();if(loaded)renderFeed();if(open!=null)renderSheet()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147482500';
  document.body.appendChild(cv);ctx=cv.getContext('2d');
  siteEl=cfg.site?document.querySelector(cfg.site):null;
  bindOverlay();addEventListener('resize',resize);resize();
  const b=typeof cfg.openButton==='string'?document.querySelector(cfg.openButton):cfg.openButton;
  if(b)b.addEventListener('click',e=>{e.preventDefault();openCom(b)});
  return api;
}
function mountAdmin(el){
  el=typeof el==='string'?document.querySelector(el):el;if(!el||!cfg)return;
  const sr=el.shadowRoot||el.attachShadow({mode:'open'});
  sr.innerHTML=`<style>${CSS}</style><div class="egc"><div id="cbox"></div></div>`;
  composer(sr.querySelector('#cbox'));
  if(!posts.length)safe(()=>api.list()).then(l=>{if(l){posts=l;refreshLists()}});
}
g.EGCComunidade={init,mountAdmin,localApi,httpApi,supabaseApi,open:()=>{const b=typeof cfg.openButton==='string'?document.querySelector(cfg.openButton):cfg.openButton;openCom(b||document.body)}};
})(window);
