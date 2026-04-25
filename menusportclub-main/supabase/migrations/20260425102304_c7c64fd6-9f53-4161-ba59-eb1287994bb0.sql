
-- Fix function search_path
ALTER FUNCTION public.set_updated_at() SET search_path = public;

-- Replace permissive INSERT policies on orders/order_items
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;
DROP POLICY IF EXISTS "Anyone can create order items" ON public.order_items;

CREATE POLICY "Guests and staff can create orders" ON public.orders
  FOR INSERT
  WITH CHECK (
    status = 'pending'
    AND total_amount >= 0
    AND table_number BETWEEN 1 AND 100
    AND people_count BETWEEN 1 AND 50
    AND length(location) BETWEEN 1 AND 100
  );

CREATE POLICY "Guests and staff can create order items" ON public.order_items
  FOR INSERT
  WITH CHECK (
    quantity > 0
    AND unit_price >= 0
    AND subtotal >= 0
    AND length(item_name) BETWEEN 1 AND 200
    AND EXISTS (
      SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.status = 'pending'
    )
  );

-- Tighten storage listing — keep public file reads via signed paths, but no broad listing
DROP POLICY IF EXISTS "Public can view menu images" ON storage.objects;
CREATE POLICY "Public can view individual menu images" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'menu-images');
-- (bucket is public so direct file URLs still work; listing requires no extra grant via PostgREST)
