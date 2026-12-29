-- Extend inquiry catalogue support without changing orders or payment scope.
ALTER TABLE inquiries DROP CONSTRAINT IF EXISTS inquiries_product_check;
ALTER TABLE inquiries ADD CONSTRAINT inquiries_product_check
 CHECK(product between 1 and 7);
