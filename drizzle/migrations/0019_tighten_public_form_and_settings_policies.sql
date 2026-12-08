-- Public forms are submitted through server actions that validate input; browsers never insert directly.
DROP POLICY IF EXISTS "anyone create ticket" ON public.support_tickets;
DROP POLICY IF EXISTS "Anyone can submit an application" ON public.career_applications;
DROP POLICY IF EXISTS "anyone submit application" ON public.partner_applications;
DROP POLICY IF EXISTS "Anyone can subscribe" ON public.newsletter_subscribers;

-- Only storefront-facing settings stay publicly readable; internal security/integration settings are admin-only.
DROP POLICY IF EXISTS "public read settings" ON public.site_settings;
CREATE POLICY "public read storefront settings" ON public.site_settings
  FOR SELECT TO anon, authenticated
  USING (
    key ~ '^(support_|social_)'
    OR key IN (
      'business_hours','address_line','notification_email','notification_mobile',
      'whatsapp_number','contact_phone','company_tagline','sale_of_the_day_skus',
      'guest_price_mode','distributor_price_visible','free_shipping_above',
      'shipping_flat_rate','cod_fee'
    )
  );