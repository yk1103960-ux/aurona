CREATE OR REPLACE FUNCTION public.admin_save_scoped_commissions(_buyer_type text, _customer_role text, _rows jsonb)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE item jsonb; config_key text;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
 IF _buyer_type NOT IN ('customer','retailer','distributor') THEN RAISE EXCEPTION 'Invalid commission scope'; END IF;
 IF _buyer_type='customer' AND _customer_role LIKE 'user:%' THEN
   IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id::text = substr(_customer_role,6)) THEN RAISE EXCEPTION 'Unknown customer'; END IF;
 ELSIF _customer_role NOT IN ('customer','retailer','distributor','staff','admin') THEN RAISE EXCEPTION 'Invalid commission scope'; END IF;
 config_key := _buyer_type || ':' || CASE WHEN _buyer_type='customer' THEN _customer_role ELSE _buyer_type END;
 FOR item IN SELECT value FROM jsonb_array_elements(_rows) LOOP
 IF (item->>'commission_value')::numeric < 0 OR ((item->>'commission_kind')='percentage' AND (item->>'commission_value')::numeric > 100) OR (item->>'max_commission')::numeric < 0 THEN RAISE EXCEPTION 'Invalid commission value'; END IF;
 IF config_key='customer:customer' THEN
 INSERT INTO public.variant_program_commissions(variant_id,program_id,commission_kind,commission_value,max_commission,is_active) VALUES ((item->>'variant_id')::uuid,(item->>'program_id')::uuid,(item->>'commission_kind')::public.commission_kind,(item->>'commission_value')::numeric,(item->>'max_commission')::numeric,(item->>'is_active')::boolean) ON CONFLICT(variant_id,program_id) DO UPDATE SET commission_kind=excluded.commission_kind,commission_value=excluded.commission_value,max_commission=excluded.max_commission,is_active=excluded.is_active;
 ELSE
 INSERT INTO public.variant_program_commissions(variant_id,program_id,commission_kind,commission_value,is_active,scoped_rules) VALUES ((item->>'variant_id')::uuid,(item->>'program_id')::uuid,'percentage',0,false,jsonb_build_object(config_key,item)) ON CONFLICT(variant_id,program_id) DO UPDATE SET scoped_rules=public.variant_program_commissions.scoped_rules || excluded.scoped_rules;
 END IF;
 END LOOP;
END $function$;