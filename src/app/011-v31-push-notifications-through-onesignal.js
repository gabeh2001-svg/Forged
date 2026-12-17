/* ===== v31: push notifications through OneSignal ===== */
const OS_APP='77fd5321-a090-4c4e-93c4-2568f5524442',OS_ON=location.hostname==='everythings-swell.netlify.app';
window.OneSignalDeferred=window.OneSignalDeferred||[];
function osWho(OS){if(!S.user)return;S.uid=S.uid||('u'+Date.now().toString(36)+Math.random().toString(36).slice(2,8));save();try{OS.login(S.uid);OS.User.addTags({name:S.full||S.user})}catch(_){}}
if(OS_ON)OneSignalDeferred.push(async OS=>{try{await OS.init({appId:OS_APP,serviceWorkerPath:'sw.js',serviceWorkerParam:{scope:'/'},autoResubscribe:true,notifyButton:{enable:false},welcomeNotification:{title:'You’re all set',message:'Swell will only send the reminders you choose. Change them any time in Settings.'}});osWho(OS);OS.Notifications.addEventListener('permissionChange',()=>{if($('#sheet .setl'))settingsSheet()})}catch(_){}});
{const _li=login;login=function(){const r=_li.apply(this,arguments);if(OS_ON)OneSignalDeferred.push(OS=>osWho(OS));return r}}
function pushState(){if(!('Notification' in window))return isStandalone()?'none':'home';const p=Notification.permission;return p==='granted'?'on':p==='denied'?'blocked':'off'}
function pushAsk(){const st=pushState();
 if(st==='home'){toast('Add Swell to your Home Screen first, then open it from there to turn on notifications.');return}
 if(st==='none'){toast('This phone or browser doesn’t support notifications. iPhones need iOS 16.4 or later.');return}
 if(st==='blocked'){toast(/iPhone|iPad/.test(navigator.userAgent)?'Notifications are switched off for Swell. Turn them on in your iPhone’s Settings, then Notifications, then Swell.':'Notifications are blocked. Allow them for Swell in your browser or phone settings.');return}
 if(st==='on'){toast('Notifications are on.');return}
 const go=OS=>OS.Notifications.requestPermission().then(()=>{if($('#sheet .setl'))settingsSheet();if(pushState()==='on')toast('Notifications are on. Swell will only send the useful ones.')});
 if(window.OneSignal&&window.OneSignal.Notifications)go(window.OneSignal);else if(OS_ON)OneSignalDeferred.push(go);else toast('Notifications only work in the installed Swell app.')}
{const _ss=settingsSheet;settingsSheet=function(){_ss.apply(this,arguments);const L=$('#sheet .setl');if(!L)return;const st=pushState(),sub={on:'On',off:'Off. Tap to turn on.',blocked:'Switched off in your phone’s settings',home:'Add Swell to your Home Screen to use these',none:'Not supported on this phone'}[st];
 L.insertAdjacentHTML('afterbegin',`<button data-a="pushask">${ico('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>')}<span>Notifications<small>${sub}</small></span></button>`)}}
document.addEventListener('click',e=>{if(e.target.closest('[data-a=pushask]'))pushAsk()});
RELEASES.find(r=>r.v==='2026.10.27').items.push({i:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',h:'Notifications',p:'Turn on notifications in Settings to hear about new features and reminders.'});
