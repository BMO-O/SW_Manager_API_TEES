-- CreateTable
CREATE TABLE "captures" (
    "id" TEXT NOT NULL,
    "hunter_id" TEXT NOT NULL,
    "character_id" TEXT NOT NULL,
    "captured_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "captures_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "captures_hunter_id_character_id_key" ON "captures"("hunter_id", "character_id");

-- AddForeignKey
ALTER TABLE "captures" ADD CONSTRAINT "captures_hunter_id_fkey" FOREIGN KEY ("hunter_id") REFERENCES "bounty_hunters"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "captures" ADD CONSTRAINT "captures_character_id_fkey" FOREIGN KEY ("character_id") REFERENCES "characters"("id") ON DELETE CASCADE ON UPDATE CASCADE;
