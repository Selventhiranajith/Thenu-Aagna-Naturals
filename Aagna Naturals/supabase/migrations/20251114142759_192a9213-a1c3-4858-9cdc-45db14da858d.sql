-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

-- 1) Independent tables first
CREATE TABLE public.products (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  benefits text,
  ingredients text,
  usage_instructions text,
  price numeric NOT NULL,
  stock_count integer NOT NULL DEFAULT 0,
  image_url text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  category text DEFAULT 'others'::text,
  CONSTRAINT products_pkey PRIMARY KEY (id)
);

CREATE TABLE public.clinic_services (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  benefits text,
  available_days text,
  available_time text,
  phone text,
  email text,
  address text,
  media_url text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT clinic_services_pkey PRIMARY KEY (id)
);

CREATE TABLE public.contact_messages (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  subject text NOT NULL,
  message text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT contact_messages_pkey PRIMARY KEY (id)
);

-- 2) Tables depending only on auth.users (Supabase built-in)
CREATE TABLE public.orders (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  total_amount numeric NOT NULL,
  payment_status text NOT NULL DEFAULT 'pending'::text,
  delivery_status text NOT NULL DEFAULT 'processing'::text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT orders_pkey PRIMARY KEY (id),
  CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);

CREATE TABLE public.profiles (
  id uuid NOT NULL,
  name text NOT NULL,
  phone text,
  address text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);

CREATE TABLE public.blogs (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  excerpt text,
  author_id uuid NOT NULL,
  image_url text,
  media jsonb DEFAULT '[]'::jsonb,
  is_published boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  category text DEFAULT 'Ayurveda Basic'::text,
  CONSTRAINT blogs_pkey PRIMARY KEY (id),
  CONSTRAINT blogs_author_id_fkey FOREIGN KEY (author_id) REFERENCES auth.users(id)
);

CREATE TABLE public.user_roles (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role text NOT NULL,              -- 🔁 FIXED: was `USER-DEFINED`
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT user_roles_pkey PRIMARY KEY (id),
  CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);

-- 3) Tables depending on products / orders / users
CREATE TABLE public.cart_items (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  product_id uuid NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT cart_items_pkey PRIMARY KEY (id),
  CONSTRAINT cart_items_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT cart_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id)
);

CREATE TABLE public.order_items (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  product_id uuid NOT NULL,
  product_name text NOT NULL,
  quantity integer NOT NULL,
  price numeric NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT order_items_pkey PRIMARY KEY (id),
  CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id),
  CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id)
);

CREATE TABLE public.product_reviews (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL,
  user_id uuid NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text NOT NULL,
  user_name text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT product_reviews_pkey PRIMARY KEY (id),
  CONSTRAINT product_reviews_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id),
  CONSTRAINT product_reviews_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);

ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert their own reviews"
ON public.product_reviews
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Public can read reviews"
ON public.product_reviews
FOR SELECT
USING (true);

CREATE POLICY "Users can update own reviews"
ON public.product_reviews
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);


create or replace function product_rating_stats()
returns table (
  product_id uuid,
  avg_rating numeric,
  review_count bigint
) as $$
  select 
    product_id,
    avg(rating) as avg_rating,
    count(*) as review_count
  from product_reviews
  group by product_id;
$$ language sql stable;






CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role     = _role
  );
$$;




-- CLEAN OLD POLICIES (ALL 3 BUCKETS)
DROP POLICY IF EXISTS "Admin can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Admin can update product images" ON storage.objects;
DROP POLICY IF EXISTS "Admin can delete product images" ON storage.objects;
DROP POLICY IF EXISTS "Public read product images" ON storage.objects;

DROP POLICY IF EXISTS "Public read blog media" ON storage.objects;
DROP POLICY IF EXISTS "Admin upload blog media" ON storage.objects;
DROP POLICY IF EXISTS "Admin update blog media" ON storage.objects;
DROP POLICY IF EXISTS "Admin delete blog media" ON storage.objects;

DROP POLICY IF EXISTS "Public read clinic media" ON storage.objects;
DROP POLICY IF EXISTS "Admin upload clinic media" ON storage.objects;
DROP POLICY IF EXISTS "Admin update clinic media" ON storage.objects;
DROP POLICY IF EXISTS "Admin delete clinic media" ON storage.objects;
DROP POLICY IF EXISTS "upload clinic-media" ON storage.objects;
DROP POLICY IF EXISTS "read clinic-media" ON storage.objects;







CREATE POLICY "Public read product images"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'product-images'
);

CREATE POLICY "Admin upload product images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'product-images'
  AND public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admin update product images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'product-images'
  AND public.has_role(auth.uid(), 'admin')
)
WITH CHECK (
  bucket_id = 'product-images'
  AND public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admin delete product images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'product-images'
  AND public.has_role(auth.uid(), 'admin')
);


-- 1) Remove old product policies (safe even if not there)
DROP POLICY IF EXISTS "Anyone can view active products" ON public.products;
DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
DROP POLICY IF EXISTS "Admins can update products" ON public.products;
DROP POLICY IF EXISTS "Admins can delete products" ON public.products;
DROP POLICY IF EXISTS "Public view active products" ON public.products;
DROP POLICY IF EXISTS "Admin manage products" ON public.products;

-- 2) Make sure RLS is ON for products
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 3) Public can view ONLY active products
CREATE POLICY "Public view active products"
ON public.products
FOR SELECT
USING (is_active = true);

-- 4) Admins can FULLY manage products (SELECT / INSERT / UPDATE / DELETE)
CREATE POLICY "Admin manage products"
ON public.products
FOR ALL
TO authenticated
USING (
  auth.uid() IN (
    SELECT user_id
    FROM public.user_roles
    WHERE role = 'admin'
  )
)
WITH CHECK (
  auth.uid() IN (
    SELECT user_id
    FROM public.user_roles
    WHERE role = 'admin'
  )
);









CREATE POLICY "Public read blog media"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'blog-media'
);

CREATE POLICY "Admin upload blog media"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'blog-media'
  AND public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admin update blog media"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'blog-media'
  AND public.has_role(auth.uid(), 'admin')
)
WITH CHECK (
  bucket_id = 'blog-media'
  AND public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admin delete blog media"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'blog-media'
  AND public.has_role(auth.uid(), 'admin')
);






-- 1) Old clinic-media policies remove (safe even if not exist)
DROP POLICY IF EXISTS "Public read clinic media" ON storage.objects;
DROP POLICY IF EXISTS "Admin upload clinic media" ON storage.objects;
DROP POLICY IF EXISTS "Admin update clinic media" ON storage.objects;
DROP POLICY IF EXISTS "Admin delete clinic media" ON storage.objects;
DROP POLICY IF EXISTS "upload clinic-media" ON storage.objects;
DROP POLICY IF EXISTS "read clinic-media" ON storage.objects;

-- 2) Public READ clinic-media (for getPublicUrl)
CREATE POLICY "Public read clinic media"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'clinic-media'
);

-- 3) Only admins can INSERT / UPDATE / DELETE clinic-media
CREATE POLICY "Admin upload clinic media"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'clinic-media'
  AND public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admin update clinic media"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'clinic-media'
  AND public.has_role(auth.uid(), 'admin')
)
WITH CHECK (
  bucket_id = 'clinic-media'
  AND public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admin delete clinic media"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'clinic-media'
  AND public.has_role(auth.uid(), 'admin')
);


-- 1) Drop old policies (safe even if some don't exist)
DROP POLICY IF EXISTS "Public can view clinic services" ON public.clinic_services;
DROP POLICY IF EXISTS "Admin manage clinic services" ON public.clinic_services;

-- 2) Make sure RLS is ENABLED
ALTER TABLE public.clinic_services ENABLE ROW LEVEL SECURITY;

-- 3) Public can ONLY READ active services
CREATE POLICY "Public can view active clinic services"
ON public.clinic_services
FOR SELECT
USING (is_active = true);

-- 4) Admin can INSERT
CREATE POLICY "Admin can insert clinic services"
ON public.clinic_services
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 5) Admin can UPDATE
CREATE POLICY "Admin can update clinic services"
ON public.clinic_services
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 6) Admin can DELETE
CREATE POLICY "Admin can delete clinic services"
ON public.clinic_services
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));




SELECT user_id, product_id, COUNT(*)
FROM public.cart_items
GROUP BY user_id, product_id
HAVING COUNT(*) > 1;


ALTER TABLE public.cart_items
ADD CONSTRAINT cart_items_user_product_unique
UNIQUE (user_id, product_id);








ALTER TABLE public.user_roles
ADD CONSTRAINT user_roles_user_id_role_key UNIQUE (user_id, role);

INSERT INTO public.user_roles (user_id, role)
VALUES ('932ab1f7-0f92-42d8-8e0e-d04d2dc43278', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;








-- WISHLIST TABLE
CREATE TABLE public.wishlist (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  product_id uuid NOT NULL,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT wishlist_pkey PRIMARY KEY (id),
  CONSTRAINT wishlist_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT wishlist_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE
);

-- OPTIONAL: avoid duplicate likes from same user on same product
ALTER TABLE public.wishlist
ADD CONSTRAINT wishlist_user_product_unique
UNIQUE (user_id, product_id);

-- Enable RLS
ALTER TABLE public.wishlist ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view wishlist"
ON public.wishlist
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can add wishlist"
ON public.wishlist
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove wishlist"
ON public.wishlist
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);



CREATE OR REPLACE FUNCTION public.wishlist_counts()
RETURNS TABLE (
  product_id uuid,
  like_count bigint
)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT product_id, COUNT(*)::bigint AS like_count
  FROM public.wishlist
  GROUP BY product_id;
$$;

CREATE OR REPLACE FUNCTION public.wishlist_counts()
RETURNS TABLE (
  product_id uuid,
  like_count bigint
)
LANGUAGE sql
AS $$
  SELECT product_id, COUNT(*)::bigint AS like_count
  FROM public.wishlist
  GROUP BY product_id;
$$;


GRANT EXECUTE ON FUNCTION public.wishlist_counts() TO authenticated;
GRANT EXECUTE ON FUNCTION public.wishlist_counts() TO anon;


DROP FUNCTION IF EXISTS public.wishlist_counts();

CREATE OR REPLACE FUNCTION public.wishlist_counts()
RETURNS TABLE (
  product_id uuid,
  like_count bigint
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT product_id, COUNT(*)::bigint AS like_count
  FROM public.wishlist
  GROUP BY product_id;
$$;

GRANT EXECUTE ON FUNCTION public.wishlist_counts() TO authenticated;
GRANT EXECUTE ON FUNCTION public.wishlist_counts() TO anon;


-- Remove old select policy (optional, to avoid confusion)
DROP POLICY IF EXISTS "Users can view wishlist" ON public.wishlist;

-- 1) Only you can see YOUR wishlist items in UI (when you filter by user_id)
CREATE POLICY "Users can view own wishlist"
ON public.wishlist
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 2) Extra policy: allow everyone to see all rows (for counts)
--    This is what makes like_count global
CREATE POLICY "Public can view wishlist for counts"
ON public.wishlist
FOR SELECT
TO authenticated, anon
USING (true);



























------------------------------------------------------------
-- 0) Helper: role check function (admin)
------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role     = _role
  );
$$;

------------------------------------------------------------
-- 1) PROFILES – user owns profile, admin full
------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "User can view own profile"   ON public.profiles;
DROP POLICY IF EXISTS "User can insert profile"     ON public.profiles;
DROP POLICY IF EXISTS "User can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admin can manage profiles"   ON public.profiles;

-- user read own
CREATE POLICY "User can view own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- user insert own
CREATE POLICY "User can insert profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- user update own
CREATE POLICY "User can update own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- admin full control
CREATE POLICY "Admin can manage profiles"
ON public.profiles
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

------------------------------------------------------------
-- 2) PRODUCTS – public read active, admin full
------------------------------------------------------------
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public view active products" ON public.products;
DROP POLICY IF EXISTS "Admin manage products"       ON public.products;

CREATE POLICY "Public view active products"
ON public.products
FOR SELECT
USING (is_active = true);

CREATE POLICY "Admin manage products"
ON public.products
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

------------------------------------------------------------
-- 3) BLOGS – public read published, admin full CRUD
------------------------------------------------------------
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published blogs" ON public.blogs;
DROP POLICY IF EXISTS "Admin read all blogs"        ON public.blogs;
DROP POLICY IF EXISTS "Admin create blogs"          ON public.blogs;
DROP POLICY IF EXISTS "Admin update blogs"          ON public.blogs;
DROP POLICY IF EXISTS "Admin delete blogs"          ON public.blogs;

CREATE POLICY "Public read published blogs"
ON public.blogs
FOR SELECT
USING (is_published = true);

CREATE POLICY "Admin read all blogs"
ON public.blogs
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin create blogs"
ON public.blogs
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin update blogs"
ON public.blogs
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin delete blogs"
ON public.blogs
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

------------------------------------------------------------
-- 4) CLINIC SERVICES – public read active, admin manage
------------------------------------------------------------
ALTER TABLE public.clinic_services ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active clinic services" ON public.clinic_services;
DROP POLICY IF EXISTS "Admin can insert clinic services"       ON public.clinic_services;
DROP POLICY IF EXISTS "Admin can update clinic services"       ON public.clinic_services;
DROP POLICY IF EXISTS "Admin can delete clinic services"       ON public.clinic_services;

CREATE POLICY "Public can view active clinic services"
ON public.clinic_services
FOR SELECT
USING (is_active = true);

CREATE POLICY "Admin can insert clinic services"
ON public.clinic_services
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin can update clinic services"
ON public.clinic_services
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin can delete clinic services"
ON public.clinic_services
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

------------------------------------------------------------
-- 5) PRODUCT REVIEWS – public read, user owns review
------------------------------------------------------------
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can insert their own reviews" ON public.product_reviews;
DROP POLICY IF EXISTS "Public can read reviews"            ON public.product_reviews;
DROP POLICY IF EXISTS "Users can update own reviews"       ON public.product_reviews;

CREATE POLICY "Users can insert their own reviews"
ON public.product_reviews
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Public can read reviews"
ON public.product_reviews
FOR SELECT
USING (true);

CREATE POLICY "Users can update own reviews"
ON public.product_reviews
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

------------------------------------------------------------
-- 6) WISHLIST – user owns; public read for counts
------------------------------------------------------------
ALTER TABLE public.wishlist ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own wishlist"         ON public.wishlist;
DROP POLICY IF EXISTS "Public can view wishlist for counts" ON public.wishlist;
DROP POLICY IF EXISTS "Users can add wishlist"              ON public.wishlist;
DROP POLICY IF EXISTS "Users can remove wishlist"           ON public.wishlist;

CREATE POLICY "Users can view own wishlist"
ON public.wishlist
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Public can view wishlist for counts"
ON public.wishlist
FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Users can add wishlist"
ON public.wishlist
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove wishlist"
ON public.wishlist
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

------------------------------------------------------------
-- 7) CART ITEMS – user owns entire cart
------------------------------------------------------------
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "User can manage own cart" ON public.cart_items;

CREATE POLICY "User can manage own cart"
ON public.cart_items
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

------------------------------------------------------------
-- 8) ORDERS – user own orders, admin full
------------------------------------------------------------
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "User can view own orders"   ON public.orders;
DROP POLICY IF EXISTS "User can create own orders" ON public.orders;
DROP POLICY IF EXISTS "Admin can manage orders"    ON public.orders;

CREATE POLICY "User can view own orders"
ON public.orders
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "User can create own orders"
ON public.orders
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin can manage orders"
ON public.orders
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

------------------------------------------------------------
-- 9) ORDER ITEMS – tied to user’s orders; admin full
------------------------------------------------------------
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "User can view own order items"   ON public.order_items;
DROP POLICY IF EXISTS "User can create own order items" ON public.order_items;
DROP POLICY IF EXISTS "Admin can manage order items"    ON public.order_items;

CREATE POLICY "User can view own order items"
ON public.order_items
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.orders o
    WHERE o.id = order_items.order_id
      AND o.user_id = auth.uid()
  )
);

CREATE POLICY "User can create own order items"
ON public.order_items
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.orders o
    WHERE o.id = order_id
      AND o.user_id = auth.uid()
  )
);

CREATE POLICY "Admin can manage order items"
ON public.order_items
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

------------------------------------------------------------
-- 10) CONTACT MESSAGES – anyone submits, only admin reads
------------------------------------------------------------
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can submit contact form"  ON public.contact_messages;
DROP POLICY IF EXISTS "Admin can view contact messages" ON public.contact_messages;

CREATE POLICY "Anyone can submit contact form"
ON public.contact_messages
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Admin can view contact messages"
ON public.contact_messages
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

------------------------------------------------------------
-- 11) USER_ROLES – admin only
------------------------------------------------------------
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin manage user roles" ON public.user_roles;

CREATE POLICY "Admin manage user roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

------------------------------------------------------------
-- 12) STORAGE OBJECTS – product-images, blog-media, clinic-media
------------------------------------------------------------
DROP POLICY IF EXISTS "Public read product images"   ON storage.objects;
DROP POLICY IF EXISTS "Admin upload product images"  ON storage.objects;
DROP POLICY IF EXISTS "Admin update product images"  ON storage.objects;
DROP POLICY IF EXISTS "Admin delete product images"  ON storage.objects;

DROP POLICY IF EXISTS "Public read blog media"       ON storage.objects;
DROP POLICY IF EXISTS "Admin upload blog media"      ON storage.objects;
DROP POLICY IF EXISTS "Admin update blog media"      ON storage.objects;
DROP POLICY IF EXISTS "Admin delete blog media"      ON storage.objects;

DROP POLICY IF EXISTS "Public read clinic media"     ON storage.objects;
DROP POLICY IF EXISTS "Admin upload clinic media"    ON storage.objects;
DROP POLICY IF EXISTS "Admin update clinic media"    ON storage.objects;
DROP POLICY IF EXISTS "Admin delete clinic media"    ON storage.objects;

-- PRODUCT IMAGES
CREATE POLICY "Public read product images"
ON storage.objects
FOR SELECT
USING (bucket_id = 'product-images');

CREATE POLICY "Admin upload product images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'product-images'
  AND public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admin update product images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'product-images'
  AND public.has_role(auth.uid(), 'admin')
)
WITH CHECK (
  bucket_id = 'product-images'
  AND public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admin delete product images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'product-images'
  AND public.has_role(auth.uid(), 'admin')
);

-- BLOG MEDIA
CREATE POLICY "Public read blog media"
ON storage.objects
FOR SELECT
USING (bucket_id = 'blog-media');

CREATE POLICY "Admin upload blog media"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'blog-media'
  AND public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admin update blog media"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'blog-media'
  AND public.has_role(auth.uid(), 'admin')
)
WITH CHECK (
  bucket_id = 'blog-media'
  AND public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admin delete blog media"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'blog-media'
  AND public.has_role(auth.uid(), 'admin')
);

-- CLINIC MEDIA
CREATE POLICY "Public read clinic media"
ON storage.objects
FOR SELECT
USING (bucket_id = 'clinic-media');

CREATE POLICY "Admin upload clinic media"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'clinic-media'
  AND public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admin update clinic media"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'clinic-media'
  AND public.has_role(auth.uid(), 'admin')
)
WITH CHECK (
  bucket_id = 'clinic-media'
  AND public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admin delete clinic media"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'clinic-media'
  AND public.has_role(auth.uid(), 'admin')
);




CREATE OR REPLACE FUNCTION public.product_rating_stats()
RETURNS TABLE (
  product_id uuid,
  avg_rating numeric,
  review_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    product_id,
    AVG(rating) AS avg_rating,
    COUNT(*) AS review_count
  FROM public.product_reviews
  GROUP BY product_id;
$$;



DROP FUNCTION IF EXISTS public.wishlist_counts();

CREATE OR REPLACE FUNCTION public.wishlist_counts()
RETURNS TABLE (
  product_id uuid,
  like_count bigint
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    product_id, 
    COUNT(*)::bigint AS like_count
  FROM public.wishlist
  GROUP BY product_id;
$$;

GRANT EXECUTE ON FUNCTION public.wishlist_counts() TO authenticated;
GRANT EXECUTE ON FUNCTION public.wishlist_counts() TO anon;







INSERT INTO public.user_roles (user_id, role)
VALUES ('dbf7e321-55ed-454d-ac4a-d50f0e727d70', 'admin');


DELETE FROM public.user_roles
WHERE user_id = 'dbf7e321-55ed-454d-ac4a-d50f0e727d70'
  AND role = 'admin';


DELETE FROM auth.users WHERE id = 'dbf7e321-55ed-454d-ac4a-d50f0e727d70';



SELECT * 
FROM public.user_roles
WHERE user_id = '932ab1f7-0f92-42d8-8e0e-d04d2dc43278';




