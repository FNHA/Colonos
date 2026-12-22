const aedes=require('aedes')(),http=require('http'),ws=require('websocket-stream');
const s=http.createServer();ws.createServer({server:s},aedes.handle);s.listen(+process.argv[2]||8888);
