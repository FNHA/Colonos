const http=require('http'),ws=require('websocket-stream'),Aedes=require('aedes');
/* uso: node broker.js puerto [retrasoMs]; el retraso hace que los mensajes se crucen entre repetidores */
const delay=+process.argv[3]||0,aedes=Aedes({authorizePublish:(c,p,cb)=>delay?setTimeout(cb,Math.random()*delay,null):cb(null)});
const s=http.createServer();ws.createServer({server:s},aedes.handle);s.listen(+process.argv[2]||8888);
