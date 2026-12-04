import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts" DROP COLUMN "description_two";
  ALTER TABLE "_posts_v" DROP COLUMN "version_description_two";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts" ADD COLUMN "description_two" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_description_two" varchar;`)
}
