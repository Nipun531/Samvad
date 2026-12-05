const {io}=require('socket.io-client');


const socket=io('http://localhost:3000');

// connect to websocket and on port 3000 which is what our server is on
socket.on('connect',()=>{
    console.log('Connected to server:',socket.id);

    // send message
    socket.emit('send_message',{
        text: "hello from client"
    })

    setInterval(()=>{
        socket.emit('send_message',{
            text:"wazzzup "+Date.now()
        })
    },2000)
})

// 2 clients at the same time are possible(but on server-side only one connection handler required)
socket.on('connect',()=>{
    console.log('Connected to server:',socket.id);

    // send message
    socket.emit('send_message',{
        text: "hello from client2"
    })
})

// recieve the acknowledgement
socket.on('recieved_message',(data)=>{
    console.log('Server says: ',data)
})



socket.on('disconnect',()=>{
    console.log('Disconnected from server');
})