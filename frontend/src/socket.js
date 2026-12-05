// create a connect socket utility-so that we dont need to do io... everytime and cna just reuse it

import {io} from 'socket.io-client';

let socket=null

// make connection
export const connectSocket = (token) =>{
    // similar to what we do intestClient.js only difference being there is auth here
    socket=io('http://localhost:3000',{
        auth : {
            token
        }
    })
    return socket
}

// retrieving connection
export const getSocket = () => socket