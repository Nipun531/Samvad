const express=require('express');
const router=express.Router();
const jwt=require('jsonwebtoken');
const { notEqual } = require('node:assert');
const secret='neliofhbg.liehgjawolk.iqfghbvetazs;oik/phjn324ryetjrtm'

const authMiddleware=(req,res,next) =>{
    try{
        // get token
        const authHeader=req.headers.authorization
        console.log("HEADER:", authHeader);

        if (!authHeader) {
        return res.status(401).json({ msg: "No token provided" });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, secret);

        req.user_uuid = decoded.user_uuid;

        next();

    }catch(e){
        console.log(err);
        return res.status(401).json({ msg: "Invalid token" });
    }
}

module.exports=(prisma) =>{
    // list of all users
    router.get('/connected-users',authMiddleware,async(req,res)=>{
          try{
            const user_uuid=req.user_uuid;
            console.log(user_uuid)
            const connections = await prisma.user_direct_mapping.findMany({
            where: {
                OR: [
                { user_uuid_1: user_uuid },
                { user_uuid_2: user_uuid }
                ],
                is_connected: true
            },
            include: {
                user1: true,
                user2: true
            }
            });
            console.log(connections)

            const connectedUsers = connections.map(conn => {
              const otherUser =
                conn.user_uuid_1 === user_uuid ? conn.user2 : conn.user1;

              return {
                user: otherUser,
                conversation_id: conn.conversation_id
              };
            });

            res.json({
                connectedUsers
            })

          }catch(e){
            return res.status(500).json({error:e.message})
          }
    })

    router.get("/user-list",authMiddleware,async(req,res)=>{
        try{
            const user_uuid=req.user_uuid
            const {q}=req.query

            const users = await prisma.users.findMany({
            where: {
                AND: [
                {
                    username: {
                    contains: q,
                    mode: "insensitive"
                    }
                },
                {
                    user_uuid: {
                    not: user_uuid // exclude self
                    }
                }
                ]
            },
            select: {
                user_uuid: true,
                username: true
            },
            take: 10 // limit results
            });

            res.json(users);

        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    });

    router.post("/create-conversation/:userId", authMiddleware, async (req, res) => {
    try {
      const currentUser = req.user_uuid;
      const otherUser = parseInt(req.params.userId);

      const user1 = Math.min(currentUser, otherUser);
      const user2 = Math.max(currentUser, otherUser);

      // check if exists
      let conversation = await prisma.user_direct_mapping.findUnique({
        where: {
          user_uuid_1_user_uuid_2: {
            user_uuid_1: user1,
            user_uuid_2: user2
          }
        }
      });

      if (!conversation) {
        conversation = await prisma.user_direct_mapping.create({
          data: {
            user_uuid_1: user1,
            user_uuid_2: user2
          }
        });
      }

      res.json(conversation);

    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  router.get('/get-conversation-messages/:conversationId',authMiddleware,async (req,res)=>{
    try{
      const currentUser=req.user_uuid;
      const conversationId=parseInt(req.params.conversationId)

      const messages = await prisma.direct_messages.findMany({
      where: {
        conversation_id: conversationId,
        is_deleted: false
      },
      orderBy: {
        createdAt: "asc"
      }
    })
  
    res.json(messages);

  } catch (e) {
    res.status(500).json({ error: e.message });
  }
  })

    return router
}