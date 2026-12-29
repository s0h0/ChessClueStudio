CREATE TABLE IF NOT EXISTS inquiries (
 id uuid PRIMARY KEY, product int NOT NULL CHECK(product between 1 and 6),
 email text NOT NULL, message text NOT NULL, created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS orders (
 id uuid PRIMARY KEY, product int NOT NULL CHECK(product=1), cents int NOT NULL CHECK(cents=2900),
 access_hash text NOT NULL, session text UNIQUE, payment text UNIQUE, email text, shipping jsonb,
 status text NOT NULL DEFAULT 'pending' CHECK(status in ('pending','expired','failed','paid','shipped','refunded')),
 created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS events (
 id text PRIMARY KEY, order_id uuid REFERENCES orders, kind text NOT NULL, created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS outbox (
 id text PRIMARY KEY, recipient text NOT NULL, subject text NOT NULL, body text NOT NULL,
 reply_to text, sent_at timestamptz, retry_at timestamptz DEFAULT now(), attempts int DEFAULT 0
);
CREATE TABLE IF NOT EXISTS profiles (
 id uuid PRIMARY KEY, consent boolean NOT NULL DEFAULT false, role text DEFAULT 'learner'
);
CREATE TABLE IF NOT EXISTS memberships (
 org uuid NOT NULL, sharing boolean NOT NULL DEFAULT false, member uuid REFERENCES profiles ON DELETE CASCADE,
 role text NOT NULL CHECK(role in ('learner','teacher','trainer')), PRIMARY KEY(org,member)
);
CREATE TABLE IF NOT EXISTS assignments (
 org uuid NOT NULL, adventure int NOT NULL CHECK(adventure between 3 and 9), PRIMARY KEY(org,adventure)
);
CREATE TABLE IF NOT EXISTS evidence (
 member uuid REFERENCES profiles ON DELETE CASCADE, attempt uuid NOT NULL,
 sequence bigserial, payload jsonb NOT NULL, PRIMARY KEY(member,attempt)
);
CREATE UNIQUE INDEX IF NOT EXISTS unique_step ON evidence(member,((payload->>'sequence')::bigint));
CREATE TABLE IF NOT EXISTS support_posts (
 id uuid PRIMARY KEY, client uuid REFERENCES profiles ON DELETE CASCADE,
 staff boolean NOT NULL, body text NOT NULL, sent_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS support_history ON support_posts(client,sent_at);
