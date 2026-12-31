
-- ============================================
-- ABHIPRAY: Customer Order Access Policies
-- ============================================

-- ORDERS
DROP POLICY IF EXISTS "Customers can view own orders"
ON public.orders;

DROP POLICY IF EXISTS "Users can view their own orders"
ON public.orders;

CREATE POLICY "Users can view their own orders"
ON public.orders
FOR SELECT
TO authenticated
USING (user_id = auth.uid());


-- ORDER ITEMS
GRANT SELECT ON public.order_items TO authenticated;

DROP POLICY IF EXISTS "Users can view their own order items"
ON public.order_items;

CREATE POLICY "Users can view their own order items"
ON public.order_items
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.orders
        WHERE orders.id = order_items.order_id
        AND orders.user_id = auth.uid()
    )
);


-- SHIPMENTS
GRANT SELECT ON public.shipments TO authenticated;

DROP POLICY IF EXISTS "Users can view their own shipments"
ON public.shipments;

CREATE POLICY "Users can view their own shipments"
ON public.shipments
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.orders
        WHERE orders.id = shipments.order_id
        AND orders.user_id = auth.uid()
    )
);


-- RETURN REQUESTS
GRANT SELECT, INSERT ON public.return_requests TO authenticated;

DROP POLICY IF EXISTS "Users can view their own return requests"
ON public.return_requests;

CREATE POLICY "Users can view their own return requests"
ON public.return_requests
FOR SELECT
TO authenticated
USING (user_id = auth.uid());


DROP POLICY IF EXISTS "Users can create return requests for their orders"
ON public.return_requests;

CREATE POLICY "Users can create return requests for their orders"
ON public.return_requests
FOR INSERT
TO authenticated
WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
        SELECT 1
        FROM public.orders
        WHERE orders.id = return_requests.order_id
        AND orders.user_id = auth.uid()
    )
);
