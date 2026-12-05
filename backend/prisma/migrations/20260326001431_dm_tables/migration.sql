-- CreateTable
CREATE TABLE "user_direct_mapping" (
    "conversation_id" SERIAL NOT NULL,
    "user_uuid_1" INTEGER NOT NULL,
    "user_uuid_2" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "is_connected" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "user_direct_mapping_pkey" PRIMARY KEY ("conversation_id")
);

-- CreateTable
CREATE TABLE "direct_messages" (
    "id" SERIAL NOT NULL,
    "text" TEXT NOT NULL,
    "sender_id" INTEGER NOT NULL,
    "conversation_id" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "direct_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_direct_mapping_user_uuid_1_user_uuid_2_key" ON "user_direct_mapping"("user_uuid_1", "user_uuid_2");

-- AddForeignKey
ALTER TABLE "user_direct_mapping" ADD CONSTRAINT "user_direct_mapping_user_uuid_1_fkey" FOREIGN KEY ("user_uuid_1") REFERENCES "users"("user_uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_direct_mapping" ADD CONSTRAINT "user_direct_mapping_user_uuid_2_fkey" FOREIGN KEY ("user_uuid_2") REFERENCES "users"("user_uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "direct_messages" ADD CONSTRAINT "direct_messages_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "user_direct_mapping"("conversation_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "direct_messages" ADD CONSTRAINT "direct_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("user_uuid") ON DELETE RESTRICT ON UPDATE CASCADE;
