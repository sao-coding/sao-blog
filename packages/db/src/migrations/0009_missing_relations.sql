-- 補上 schema 一直漏掉的外鍵與唯一索引。
-- 先清掉會讓約束建立失敗的資料（指向不存在對象的孤兒、重複的文章標籤），再轉型、加約束。
-- 上層已不存在的分類 / 回覆只會變成頂層，不會被刪除。
UPDATE "categories" c SET "parent_id" = NULL WHERE c."parent_id" IS NOT NULL AND NOT EXISTS (SELECT 1 FROM "categories" p WHERE p."id" = c."parent_id");--> statement-breakpoint
UPDATE "comments" c SET "thread" = NULL WHERE c."thread" IS NOT NULL AND NOT EXISTS (SELECT 1 FROM "comments" p WHERE p."id" = c."thread");--> statement-breakpoint
DELETE FROM "comment_likes" l WHERE NOT EXISTS (SELECT 1 FROM "comments" c WHERE c."id" = l."comment_id") OR NOT EXISTS (SELECT 1 FROM "user" u WHERE u."id"::text = l."user_id");--> statement-breakpoint
DELETE FROM "post_likes" l WHERE NOT EXISTS (SELECT 1 FROM "user" u WHERE u."id"::text = l."user_id");--> statement-breakpoint
DELETE FROM "post_tags" a USING "post_tags" b WHERE a."post_id" = b."post_id" AND a."tag_id" = b."tag_id" AND a."id" > b."id";--> statement-breakpoint
DROP INDEX "post_tags_unique_idx";--> statement-breakpoint
ALTER TABLE "comment_likes" ALTER COLUMN "user_id" SET DATA TYPE uuid USING "user_id"::uuid;--> statement-breakpoint
ALTER TABLE "post_likes" ALTER COLUMN "user_id" SET DATA TYPE uuid USING "user_id"::uuid;--> statement-breakpoint
ALTER TABLE "categories" ADD CONSTRAINT "categories_parent_id_categories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comment_likes" ADD CONSTRAINT "comment_likes_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comment_likes" ADD CONSTRAINT "comment_likes_comment_id_comments_id_fk" FOREIGN KEY ("comment_id") REFERENCES "public"."comments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_thread_comments_id_fk" FOREIGN KEY ("thread") REFERENCES "public"."comments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "post_likes" ADD CONSTRAINT "post_likes_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "post_tags_unique_idx" ON "post_tags" USING btree ("post_id","tag_id");