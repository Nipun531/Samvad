require('dotenv').config();

const express = require('express');
const jwt=require('jsonwebtoken')
const app = express();
const cors = require('cors');
const authRoutes = require('./api/auth');
const userRoutes=require('./api/users')

const secret='neliofhbg.liehgjawolk.iqfghbvetazs;oik/phjn324ryetjrtm'

// map to store online users with their socket ids
const onlineUsers = new Map();

// for websockets
const http = require('http'); // ✅ NEW
const { Server } = require('socket.io'); // ✅ NEW

// new way of client initialization on prisma 7 and above
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg'); // ✅ correct import

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

const port = 3000;

app.use(cors());
app.use(express.json());

app.use('/', authRoutes(prisma));
app.use('/user',userRoutes(prisma))

// for socket we will not use this
// app.listen(port, () => {
//   console.log("Server running on port", port);
// });


const server = http.createServer(app);

// below is the websocket bascics

// ✅ Attach socket.io
// const io = new Server(server, {
//   cors: {
//     origin: "*"
//   }
// });

// // ✅ BASIC SOCKET CONNECTION
// io.on("connection", (socket) => {
//   console.log("User connected:", socket.id);

//   // sending message(the "send_message" name part must be same on both client and server,it can be anything really,all the client needs is emit and server to recieve that emit)
//   socket.on("send_message",(data)=>{
//     console.log("Message recieved: ",data);

//     // acknowledgement of message
//     socket.emit("recieved_message",{
//       text:`message recieved`
//     })
//   })

  
//   // disconnect
//   socket.on("disconnect", () => {
//     console.log("User disconnected:", socket.id);
//   });
// });


// now websocket integration for project


// same server initialisation
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

// auth middleware for socket
io.use((socket,next)=>{
  try{
    // this gets sent from client(refer socket.js)
    const token= socket.handshake.auth.token
    if(!token){
      return next(new Error('No token'))
    }
    // verify token
    const user=jwt.verify(token,secret)
    socket.user=user;
    next()
  }catch(error){
    next(new Error("Auth error"));
  }
})

io.on('connection',(socket)=>{
  console.log('user connected',socket.user.username)

  // store user in map
  const userId=socket.user.user_uuid
  onlineUsers.set(userId,socket.id);

    console.log(`${socket.user.username} is ONLINE`);

  // 🔥 BROADCAST ONLINE
  io.emit("user_online", { userId });

   // 🔥 SEND CURRENT ONLINE USERS TO THIS CLIENT
  socket.emit("online_users", Array.from(onlineUsers.keys()));

  socket.on('disconnect', () => {
    onlineUsers.delete(userId);

    await prisma.users.update({
    where: {
      user_uuid: userId
    },
    data: {
      last_seen: new Date()
    }
  });

    console.log(`${socket.user.username} is OFFLINE`);

    // 🔥 BROADCAST OFFLINE
    io.emit("user_offline", { 
      userId,
      lastSeen: newDate()
     });
  });


  // socket.on('send_message',(data)=>{
  //   console.log('Message recieved, ',socket.user.username,': ',data);
  //   const recieverSocket=onlineUsers.get(data.to);
  //   // now send the message to the recieveing user
  //   if(recieverSocket){
  //     io.to(recieverSocket).emit('recieve_message',{
  //       text:data.text,
  //       from:socket.user.username
  //     })
  //   }
  // })
      socket.on("typing", (data) => {
      const { conversationId } = data;

      socket.to(conversationId).emit("typing", {
        username: socket.user.username,
        conversationId
      });
    });

  socket.on("send_message", async (data) => {
  try {
    const { conversationId, text } = data;

    const senderId = socket.user.user_uuid;

    // ✅ Save message to DB
    const message = await prisma.direct_messages.create({
      data: {
        text,
        sender_id: senderId,
        conversation_id: conversationId
      }
    });



    // ✅ Broadcast to room
    io.to(conversationId).emit("receive_message", message);

  } catch (err) {
    console.error("Send message error:", err);
  }
});

   //  JOIN ROOM
  socket.on("join_room", (conversationId) => {
    socket.join(conversationId);
    console.log(`${socket.user.username} joined room ${conversationId}`);
  });

})



//  IMPORTANT: use server.listen NOT app.listen
server.listen(port, () => {
  console.log("Server running on port", port);
})