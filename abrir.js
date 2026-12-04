/* Vai buscar os ficheiros da app, abre-os com o código e guarda-os no telemóvel. */
{
const GAVETA='treinos-ficheiros',raiz=new URL('./',location.href).href;
async function obter(codigo){
  const rv=await fetch('v',{cache:'no-store'});if(!rv.ok)throw Error('rede');
  const v=(await rv.text()).trim(),c=await caches.open(GAVETA);
  if(localStorage.treinosV===v&&await c.match(raiz))return false;
  const r=await fetch('dados-'+v+'.bin');if(!r.ok)throw Error('rede');
  const b=new Uint8Array(await r.arrayBuffer());
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(codigo),'PBKDF2',false,['deriveKey']);
  const k=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b.slice(0,16),iterations:600000},base,{name:'AES-GCM',length:256},false,['decrypt']);
  let d;try{d=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(16,28)},k,b.slice(28)))}catch{throw Error('codigo')}
  const n=new DataView(d.buffer).getUint32(0),lista=JSON.parse(new TextDecoder().decode(d.slice(4,4+n)));
  let p=4+n;
  for(const [nome,tipo,t] of lista){await c.put(raiz+nome,new Response(d.slice(p,p+t),{headers:{'content-type':tipo}}));p+=t}
  localStorage.treinosC=codigo;localStorage.treinosV=v;
  return true;
}
const $=s=>document.querySelector(s);
if($('#app')){ /* a app já está aberta: procura uma versão nova e muda para ela */
  let aVer=false;
  const ver=async()=>{
    if(aVer||document.hidden||!localStorage.treinosC)return;aVer=true;
    try{if(await obter(localStorage.treinosC)&&!$('#dlg').open)location.reload()}catch{}
    aVer=false;
  };
  setTimeout(ver,1500);document.addEventListener('visibilitychange',ver);
}else{
  const abrir=async codigo=>{
    $('#f button').disabled=true;$('#m').textContent='A abrir…';
    try{
      await obter(codigo);await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;location.reload();
    }catch(e){
      if(e.message==='codigo')delete localStorage.treinosC;
      $('#f').hidden=false;$('#f button').disabled=false;
      $('#m').textContent=e.message==='codigo'?'Código errado':'Precisas de internet para abrir a primeira vez';
    }
  };
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),app=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
  if(localStorage.treinosC)abrir(localStorage.treinosC);
  else if(ios&&!app)$('#inst').hidden=$('#ja').hidden=false;
  else $('#f').hidden=false;
  $('#ja').onclick=()=>{$('#inst').hidden=$('#ja').hidden=true;$('#f').hidden=false;$('#c').focus()};
  $('#f').onsubmit=ev=>{ev.preventDefault();abrir($('#c').value.toLowerCase().replace(/[^a-z]/g,''))};
}
}
