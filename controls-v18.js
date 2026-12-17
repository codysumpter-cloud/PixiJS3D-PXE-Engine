function createReallmInput(api) {
 const $=id=>document.getElementById(id), clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const keys=new Set(), coarse=matchMedia('(pointer: coarse)').matches;
 let mode='auto',lastInput=coarse?'touch':'keyboard',lastTouch=performance.now(),idle=false;const IDLE_MS=4000;
 let joystick={id:null,x:0,y:0,cx:0,cy:0}, attackId=null, padId=null, previous=[], flicked=false, padText='', touchVisible=coarse, touchHeld=false, padHeld=false;
 const settings=$('settings'), zone=$('moveZone'), joy=$('joy'), knob=$('knob'), strike=$('attackTouch'), activeTouches=new Map();
 let pinch=0, suppressed=false;
 const ready=()=>api.ready();
 function resetStick(){joystick.id=null;joystick.x=joystick.y=0;knob.style.transform='translate(-50%,-50%)';joy.style.left='50%';joy.style.top='50%';}
 function cancel(){keys.clear();resetStick();touchHeld=padHeld=false;attackId=null;activeTouches.clear();pinch=0;api.cancelAttack();strike.classList.remove('holding');}
 function syncTouch(){const on=mode==='on'||(mode==='auto'&&lastInput==='touch');if(!on&&touchVisible){resetStick();attackId=null;touchHeld=false;strike.classList.remove('holding');}touchVisible=on;document.body.classList.toggle('touch-on',on);const next=mode==='auto'&&on&&settings.hidden&&!touchHeld&&joystick.id===null&&activeTouches.size===0&&performance.now()-lastTouch>=IDLE_MS;if(next!==idle){idle=next;document.body.classList.toggle('touch-idle',idle);}const b=$('touchToggle');const label='Touch: '+(mode==='auto'?'Auto':mode==='on'?'On':'Off');if(b.textContent!==label){b.textContent=label;b.setAttribute('aria-label','Touch controls '+mode+'. Activate to change mode.');}}
 function markInput(kind){lastInput=kind;if(kind==='touch')lastTouch=performance.now();syncTouch();}
 function setTouch(on){mode=typeof on==='boolean'?(on?'on':'off'):on;syncTouch();}
 function nextTouchMode(){setTouch(mode==='auto'?'on':mode==='on'?'off':'auto');}
 // Pointer modality is determined by the actual event, not by the presence of a touchscreen.
 addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')markInput('touch');else if(e.pointerType==='mouse'&&joystick.id===null&&!touchHeld)markInput('mouse');},{capture:true,passive:true});
 for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>{if(e.pointerType==='touch'||e.pointerType==='pen'){lastTouch=performance.now();syncTouch();}},{passive:true});
 addEventListener('pointermove',e=>{if(e.pointerType==='touch'||e.pointerType==='pen'){if(touchVisible){lastTouch=performance.now();if(idle)syncTouch();}}else if(e.pointerType==='mouse'&&joystick.id===null&&!touchHeld&&(Math.abs(e.movementX)+Math.abs(e.movementY)>2)&&lastInput!=='mouse')markInput('mouse');},{passive:true});
 function toggleSettings(force){const show=typeof force==='boolean'?force:settings.hidden;settings.hidden=!show;document.body.classList.toggle('settings-open',show);$('settingsBtn').setAttribute('aria-expanded',String(show));cancel();suppressed=true;if(show){if(document.pointerLockElement)document.exitPointerLock();settings.focus();}else {$('frame').focus({preventScroll:true});lastTouch=performance.now();}syncTouch();}
 function act(fn){if(ready())fn();}
 function attackHeld(value){touchHeld=value;strike.classList.toggle('holding',value);}
 function stick(x,y,dead=.18){if(!Number.isFinite(x)||!Number.isFinite(y))return [0,0];let len=Math.hypot(x,y);if(len<=dead)return[0,0];let m=clamp((len-dead)/(1-dead),0,1);return[x/len*m,y/len*m];}
 function stickMove(e){if(e.pointerId!==joystick.id)return;let dx=e.clientX-joystick.cx,dy=e.clientY-joystick.cy,len=Math.hypot(dx,dy),r=Math.max(25,joy.clientWidth*.36),m=Math.min(1,r/Math.max(.001,len));[joystick.x,joystick.y]=stick(dx/r,-dy/r,.10);knob.style.transform='translate(calc(-50% + '+dx*m+'px),calc(-50% + '+dy*m+'px))';}
 zone.addEventListener('pointerdown',e=>{if(joystick.id!==null||!ready()||!settings.hidden||!e.isPrimary&&e.pointerType==='mouse')return;e.preventDefault();const rect=zone.getBoundingClientRect(),r=joy.clientWidth/2;joystick.id=e.pointerId;joystick.cx=clamp(e.clientX,rect.left+r,rect.right-r);joystick.cy=clamp(e.clientY,rect.top+r,rect.bottom-r);joy.style.left=(joystick.cx-rect.left)+'px';joy.style.top=(joystick.cy-rect.top)+'px';zone.setPointerCapture(e.pointerId);stickMove(e);});
 zone.addEventListener('pointermove',stickMove);
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(ev,e=>{if(e.pointerId===joystick.id)resetStick();});
 strike.addEventListener('pointerdown',e=>{if(attackId!==null||!ready()||!settings.hidden)return;e.preventDefault();attackId=e.pointerId;strike.setPointerCapture(e.pointerId);attackHeld(true);api.attack();});
 strike.addEventListener('pointerup',e=>{if(e.pointerId===attackId){attackId=null;attackHeld(false);}});
 for(const ev of ['pointercancel','lostpointercapture'])strike.addEventListener(ev,e=>{if(e.pointerId===attackId){attackId=null;attackHeld(false);api.cancelAttack();}});
 strike.addEventListener('click',e=>{if(e.detail===0&&ready()&&settings.hidden)api.attack();});
 for(const [id,fn] of [['rotateL',()=>api.rotate(-1)],['rotateR',()=>api.rotate(1)],['zoomOut',()=>api.zoom(.85)],['zoomIn',()=>api.zoom(1/.85)],['foxTouch',api.fox],['ballMode',api.ballMode],['attack',api.attack],['fox',api.fox],['clock',api.pause],['flash',api.flash]])$(id).addEventListener('click',()=>act(fn));
 $('settingsBtn').onclick=()=>toggleSettings();$('closeSettings').onclick=()=>toggleSettings(false);$('touchToggle').onclick=nextTouchMode;
 $('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('shell').requestFullscreen();}catch(e){$('fullscreen').title='Fullscreen unavailable in this browser';}};
 if(!$('shell').requestFullscreen)$('fullscreen').hidden=true;
 addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k!=='escape'&&!settings.hidden&&e.target.matches?.('input,select,textarea,button'))return;if(k!=='escape'&&settings.hidden&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','q','e','x','v','t','f','b','c','i','j','k','l','g','1','2','3','4',' ','+','-','='].includes(k))markInput('keyboard');if(settings.hidden&&e.target=== $('settingsBtn')&&(k===' '||k==='enter'))return;if([' ','arrowup','arrowdown','arrowleft','arrowright','escape'].includes(k))e.preventDefault();if(k==='escape'&&!e.repeat){toggleSettings();return;}if(!settings.hidden||!ready())return;keys.add(k);if(!e.repeat){if(k==='x')api.attack();if(k==='v')api.fox();if(k==='f')api.launchBall();if(k==='b')api.ballMode();if(k==='q')api.rotate(-1);if(k==='e')api.rotate(1);if(k===' ')api.pause();if(k==='t')api.flash();if(k==='+'||k==='=')api.zoom(1/.85);if(k==='-')api.zoom(.85);}});
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 addEventListener('blur',()=>{cancel();suppressed=true;});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();suppressed=true;}});
 const frame=$('frame');
 frame.addEventListener('wheel',e=>{if(!settings.hidden||!ready())return;e.preventDefault();api.zoom(Math.exp(-e.deltaY*.001));},{passive:false});
 function pinchDist(){const a=[...activeTouches.values()];return a.length===2?Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]):0;}
 frame.addEventListener('pointerdown',e=>{if(api.brushActive?.()||e.pointerType!=='touch'||!settings.hidden||!ready()||activeTouches.size>=2)return;activeTouches.set(e.pointerId,[e.clientX,e.clientY]);frame.setPointerCapture(e.pointerId);pinch=pinchDist();});
 frame.addEventListener('pointermove',e=>{if(!activeTouches.has(e.pointerId))return;let previous=activeTouches.get(e.pointerId);activeTouches.set(e.pointerId,[e.clientX,e.clientY]);if(api.perspective?.()&&activeTouches.size===1){api.look?.((e.clientX-previous[0])*.004,(e.clientY-previous[1])*.004);return;}let n=pinchDist();if(n>8&&pinch>8)api.zoom(n/pinch);pinch=n;});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])frame.addEventListener(ev,e=>{activeTouches.delete(e.pointerId);pinch=pinchDist();});
 function updateStatus(s){if(s!==padText){padText=s;$('padStatus').textContent=s;}}
 function poll(dt){let pads=[];try{pads=Array.from(navigator.getGamepads?.()||[]);}catch{}let pad=pads.find(p=>p&&p.connected&&p.index===padId)||pads.find(p=>p&&p.connected&&(p.mapping==='standard'||(p.axes.length>=4&&p.buttons.length>=16)));
 let ax=0,ay=0;
 if(!pad){if(padId!==null){api.cancelAttack();padId=null;previous=[];flicked=false;}padHeld=false;updateStatus(pads.some(Boolean)?'Controller mapping unavailable':'Controller: press any button');}
 else{const buttons=Array.from(pad.buttons,b=>!!b?.pressed||b?.value>.55), axis=i=>Number.isFinite(pad.axes[i])?pad.axes[i]:0;
 if(padId!==pad.index){padId=pad.index;previous=buttons.slice();flicked=false;padHeld=false;suppressed=true;}
 const press=i=>buttons[i]&&!previous[i];const rx=axis(2);if(Math.hypot(axis(0),axis(1))>.22||Math.abs(rx)>.3||buttons.some((v,i)=>v&&!previous[i])||(pad.buttons[6]?.value||0)>.2||(pad.buttons[7]?.value||0)>.2){if(lastInput!=='gamepad')markInput('gamepad');}
 updateStatus('Controller: connected'+(pad.mapping==='standard'?'':' (generic)'));
 if(!document.hidden&&ready()){
 if(press(9))toggleSettings();
 if(press(8))api.pause();
 if(settings.hidden&&!suppressed){[ax,ay]=stick(axis(0),-axis(1));if(!ax&&!ay){ax=Number(!!buttons[15])-Number(!!buttons[14]);ay=Number(!!buttons[12])-Number(!!buttons[13]);}
 if(press(4))api.rotate(-1);if(press(5))api.rotate(1);
 if(api.perspective?.()){api.look?.((Math.abs(rx)>.15?rx:0)*dt*2,(Math.abs(axis(3))>.15?axis(3):0)*dt*2);}else if(!flicked&&Math.abs(rx)>.65){api.rotate(rx>0?1:-1);flicked=true;}else if(flicked&&Math.abs(rx)<.3)flicked=false;
 if(press(2))api.attack();padHeld=!!buttons[2];if(press(0))api.fox();if(press(1))api.ballMode();if(press(3))api.flash();const lt=pad.buttons[6]?.value||0,rt=pad.buttons[7]?.value||0;if(Math.abs(rt-lt)>.12)api.zoom(Math.exp((rt-lt)*dt*1.5));
 }else{padHeld=false;if(!buttons[2]&&Math.abs(rx)<.3&&Math.hypot(axis(0),axis(1))<.18)suppressed=false;}
 }previous=buttons;}
 let x=0,z=0,walk=false,held=false;
 if(settings.hidden&&!document.hidden){let kx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),kz=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));
 if(kx||kz){let l=Math.hypot(kx,kz);x=kx/l;z=kz/l;walk=keys.has('shift');}
 else if(joystick.id!==null){x=joystick.x;z=joystick.y;}
 else{x=ax;z=ay;}
 held=keys.has('x')||touchHeld||padHeld;}
 let magnitude=Math.min(1,Math.hypot(x,z));if(magnitude>0&&magnitude<.55)walk=true;
 if(mode==='auto'&&touchVisible&&!idle&&performance.now()-lastTouch>=IDLE_MS)syncTouch();return {x,z,walk,magnitude,held,sprint:keys.has('shift')||touchHeld||padHeld||!!pad?.buttons?.[10]?.pressed,settings:!settings.hidden};
 }
 syncTouch();
 return {poll,cancel,stick,toggleSettings,setTouch,markInput,mode:()=>mode,modality:()=>lastInput};
}