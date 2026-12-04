BEGIN;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "captures" GROUP BY "character_id" HAVING count(*) > 1) THEN
    RAISE EXCEPTION 'Existem capturas duplicadas. Resolva-as antes da migração.';
  END IF;
  IF EXISTS (SELECT 1 FROM "captures" GROUP BY "hunter_id" HAVING count(*) > 6) THEN
    RAISE EXCEPTION 'Existem caçadores com mais de seis capturas. Resolva-as antes da migração.';
  END IF;
  IF EXISTS (SELECT 1 FROM "characters" GROUP BY lower(btrim("nome")) HAVING count(*) > 1) THEN
    RAISE EXCEPTION 'Existem nomes duplicados no catálogo. Resolva-os antes da migração.';
  END IF;
END $$;
-- Existing duplicate captures must be resolved explicitly before migration.
ALTER TYPE "CharacterClass" ADD VALUE 'DESCONHECIDO';
ALTER TYPE "CharacterRace" ADD VALUE 'DESCONHECIDA';
ALTER TYPE "CharacterAlliance" ADD VALUE 'DESCONHECIDA';
ALTER TABLE "characters" ADD COLUMN "external_data" JSONB;
CREATE UNIQUE INDEX "characters_nome_normalizado_key" ON "characters" (lower(btrim("nome")));
CREATE UNIQUE INDEX "captures_character_id_key" ON "captures"("character_id");
CREATE INDEX "captures_hunter_id_idx" ON "captures"("hunter_id");
ALTER TABLE "captures" DROP CONSTRAINT "captures_character_id_fkey";
ALTER TABLE "captures" ADD CONSTRAINT "captures_character_id_fkey" FOREIGN KEY ("character_id") REFERENCES "characters"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
-- Previous refresh credentials were stored in plaintext; require a new login after upgrade.
DELETE FROM "refresh_tokens";
CREATE UNIQUE INDEX "refresh_tokens_hunter_id_key" ON "refresh_tokens"("hunter_id");
CREATE TABLE "revoked_tokens" ("digest" TEXT PRIMARY KEY, "expires_at" TIMESTAMP(3) NOT NULL);
CREATE INDEX "revoked_tokens_expires_at_idx" ON "revoked_tokens"("expires_at");

COMMIT;
