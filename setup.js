const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const res='android/app/src/main/res';
if(fs.existsSync(res))fs.cpSync('icons',res,{recursive:true});
const d=path.join(os.homedir(),'.android');fs.mkdirSync(d,{recursive:true});
fs.copyFileSync('debug.keystore',path.join(d,'debug.keystore'));
const g='android/app/build.gradle';
if(fs.existsSync(g)){
  let t=fs.readFileSync(g,'utf8');const run=process.env.GITHUB_RUN_NUMBER||'1';
  t=t.replace(/versionCode \d+/,'versionCode '+run).replace(/versionName "[^"]*"/,'versionName "1.'+run+'"');
  if(!/signingConfigs/.test(t))t=t.replace(/(\n    buildTypes \{)/,'\n    signingConfigs {\n        debug {\n            storeFile file("../../debug.keystore")\n            storePassword "android"\n            keyAlias "androiddebugkey"\n            keyPassword "android"\n            storeType "pkcs12"\n        }\n    }$1');
  fs.writeFileSync(g,t);
}
try{const o=cp.execSync('keytool -list -v -keystore debug.keystore -storepass android',{encoding:'utf8'});const m=/SHA256:\s*([0-9A-F:]+)/i.exec(o);console.log('SIGNING KEY SHA256:',m?m[1]:'?')}catch(e){console.log('keytool not available')}
console.log('icons, signing key and version applied');
