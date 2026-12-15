const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.get('/', (req,res)=>{
res.send(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>WORLD RADIO - قنوات</title>
<script src="/socket.io/socket.io.js"></script>
<style>
body{background:#000;color:#fff;font-family:sans-serif;text-align:center;padding:15px}
button{width:95%;padding:18px;margin:6px 0;font-size:20px;border:none;border-radius:12px;color:#fff}
.red{background:#d00}.green{background:#0a7}.blue{background:#07a}
.box{background:#111;padding:15px;border-radius:12px;margin:10px 0}
.chan{width:30%;padding:15px;font-size:18px;background:#222;border:2px solid #444}
.active{background:#0a7 !important;border-color:#fff !important}
#chat{height:150px;overflow-y:auto;text-align:right}
</style>
</head>
<body>
<h1>📻 WORLD RADIO - قنوات</h1>
<div class="box" id="status">كنتاصل...</div>
<div class="box">القناة: <b id="myChan" style="font-size:22px;color:#0f0">قناة 1</b> | ناس: <b id="users">0</b></div>
<h3>📡 اختار القناة:</h3>
<button class="chan active" onclick="joinChan('1',this)">📻 1</button>
<button class="chan" onclick="joinChan('2',this)">📻 2</button>
<button class="chan" onclick="joinChan('3',this)">📻 3</button>
<button class="chan" onclick="joinChan('88.5',this)">📻 88.5 FM</button>
<button class="chan" onclick="joinChan('99.9',this)">📻 99.9 FM</button>
<button class="chan" onclick="joinChan('SOS',this)">🚨 SOS</button>
<button class="red" id="talkBtn">🎤 بقا بارك و هضر للقناة</button>
<button class="blue" onclick="toggleListen()">🔊 السمع ON/OFF</button>
<div class="box"><b>💬 شات القناة:</b><div id="chat"></div></div>
<input id="msg" placeholder="كتب ميساج للقناة..." style="width:80%;padding:12px">
<button class="green" onclick="sendChat()">Send</button>
<script>
const socket = io();
let listen=true, mediaRecorder, stream, currentChan='1';
socket.on('connect', ()=>{ document.getElementById('status').innerText='✅ متاصل - نتا في قناة 1'; socket.emit('join','1'); });
socket.on('users', u => document.getElementById('users').innerText=u);
socket.on('chat', m => { let d=document.getElementById('chat'); d.innerHTML+='<div>'+m+'</div>'; d.scrollTop=d.scrollHeight; });
function joinChan(ch, btn){ currentChan=ch; document.getElementById('myChan').innerText='قناة '+ch; document.getElementById('chat').innerHTML=''; document.querySelectorAll('.chan').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); socket.emit('join', ch); document.getElementById('status').innerText='✅ دخلتي لقناة '+ch; }
function sendChat(){ let v=document.getElementById('msg').value; if(!v) return; socket.emit('chat','👤 واحد: '+v); document.getElementById('msg').value=''; }
socket.on('voice', async (data)=>{ if(!listen) return; let a=new Audio(); a.src=URL.createObjectURL(new Blob([data],{type:'audio/webm'})); a.play(); });
function toggleListen(){ listen=!listen; alert(listen?'السمع خدام':'السمع حابس'); }
let btn=document.getElementById('talkBtn');
btn.addEventListener('pointerdown', async ()=>{ stream=await navigator.mediaDevices.getUserMedia({audio:true}); mediaRecorder=new MediaRecorder(stream,{mimeType:'audio/webm'}); mediaRecorder.ondataavailable=e=>{ if(e.data.size>0) socket.emit('voice',e.data); }; mediaRecorder.start(250); btn.innerText='🔴 كتهضر في قناة '+currentChan+'... طلق باش تسالي'; btn.style.background='#900'; });
btn.addEventListener('pointerup', ()=>{ if(mediaRecorder) mediaRecorder.stop(); if(stream) stream.getTracks().forEach(t=>t.stop()); btn.innerText='🎤 بقا بارك و هضر للقناة'; btn.style.background='#d00'; });
</script>
</body>
</html>`);
});
io.on('connection', (socket)=>{
  let currentRoom='1'; socket.join('1');
  socket.on('join', (room)=>{ socket.leave(currentRoom); currentRoom=room; socket.join(room); io.to(currentRoom).emit('users', io.sockets.adapter.rooms.get(currentRoom)?.size||0); socket.emit('chat','✅ دخلتي لقناة '+room); });
  socket.on('voice', (data)=>{ socket.to(currentRoom).emit('voice', data); });
  socket.on('chat', (msg)=>{ io.to(currentRoom).emit('chat', msg); });
  socket.on('disconnect', ()=>{ io.to(currentRoom).emit('users', io.sockets.adapter.rooms.get(currentRoom)?.size||0); });
});
const PORT = process.env.PORT || 3000;
server.listen(PORT, ()=>{ console.log('RADIO KHEDAM F PORT '+PORT); });
