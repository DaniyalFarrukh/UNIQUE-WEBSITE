-- Phase 2: Seed Data (Idempotent)
-- Working titles, placeholder prices/stock (PKR), zero fake reviews, unconfirmed specs marked null.

insert into public.store_settings (
  id,
  store_name,
  support_email,
  support_phone,
  owner_alert_email,
  currency,
  shipping_rates,
  payment_methods
) values (
  1,
  'Unique Scales',
  'support@example.com',
  '+92 300 0000000',
  'owner@example.com',
  'PKR',
  '[
    {"id": "standard", "label": "Standard Courier Shipping", "amount": 350, "free_over": 25000, "estimated_days": "3-5 business days"}
  ]'::jsonb,
  '{
    "cod": {
      "enabled": true,
      "label": "Cash on Delivery",
      "instructions": "Pay in cash when your order arrives."
    },
    "bank_transfer": {
      "enabled": true,
      "label": "Bank Transfer",
      "instructions": "Bank details to be confirmed in Admin Settings. Include your order number as payment reference."
    }
  }'::jsonb
)
on conflict (id) do nothing;

-- Collections
insert into public.collections (slug, title, description, sort_order)
values
  ('body-scales', 'Body Scales', '8-electrode dual-frequency body composition scales that work with the Unique Health app.', 1),
  ('nutrition-scales', 'Nutrition Scales', 'Smart food scale with TFT display and nutrient tracking in the Unique Health app.', 2)
on conflict (slug) do nothing;

-- Product 1: Pro 8-Electrode
with col_body as (
  select id from public.collections where slug = 'body-scales' limit 1
),
p1 as (
  insert into public.products (
    slug,
    title,
    subtitle,
    category,
    status,
    story_template,
    description_html,
    highlights,
    metrics_tabs,
    specifications,
    box_contents,
    setup_guide,
    faqs,
    tags,
    seo_title,
    seo_description,
    collection_id,
    sort_order
  )
  select
    'pro-8-electrode',
    'Pro 8-Electrode',
    '8-electrode, dual-frequency body composition scale. Works with the Unique Health app.',
    'body',
    'active',
    'pro_8_electrode',
    '<p>Pro 8-Electrode uses dual-frequency bioelectrical impedance across 8 electrodes to estimate full-body and segmental composition, syncing up to 57 metrics to the Unique Health app over WiFi or Bluetooth.</p><p><strong>Not a medical device. Readings are estimates.</strong></p>',
    '[
      {"title": "8-electrode dual-frequency", "detail": "Measures upper and lower body segments rather than estimating from feet alone."},
      {"title": "57 metrics in Unique Health", "detail": "Weight, BMI, body fat, muscle rate, body water, bone mass, visceral fat, protein, BMR, metabolic age, skeletal muscle, subcutaneous fat, and more."},
      {"title": "WiFi + Bluetooth sync", "detail": "Automatic user recognition with automatic background sync and USB-C rechargeable battery."},
      {"title": "402 lb capacity", "detail": "Supports up to 402 lb (about 182 kg) with integrated resting heart rate readout."}
    ]'::jsonb,
    '[
      {
        "tab": "Core Body",
        "segment": "whole_body",
        "metrics": ["Weight", "BMI", "Body Fat %", "Muscle Rate", "Body Water %", "Bone Mass", "Protein %", "BMR", "Metabolic Age"]
      },
      {
        "tab": "Deep & Visceral",
        "segment": "torso",
        "metrics": ["Visceral Fat", "Subcutaneous Fat", "Skeletal Muscle", "Resting Heart Rate"]
      },
      {
        "tab": "Segmental Arms",
        "segment": "arms",
        "metrics": ["Left Arm Muscle", "Right Arm Muscle", "Left Arm Fat", "Right Arm Fat"]
      },
      {
        "tab": "Segmental Legs",
        "segment": "legs",
        "metrics": ["Left Leg Muscle", "Right Leg Muscle", "Left Leg Fat", "Right Leg Fat"]
      }
    ]'::jsonb,
    '[
      {"label": "Electrode architecture", "value": "8-electrode, dual-frequency"},
      {"label": "App metrics", "value": "57 metrics in the Unique Health app"},
      {"label": "Connectivity", "value": "WiFi + Bluetooth"},
      {"label": "User recognition", "value": "Automatic user recognition"},
      {"label": "Heart rate", "value": "Supported"},
      {"label": "Power", "value": "USB-C rechargeable"},
      {"label": "Maximum capacity", "value": "402 lb (about 182 kg)"},
      {"label": "Dimensions & weight", "value": null},
      {"label": "Display type", "value": null},
      {"label": "Warranty period", "value": null}
    ]'::jsonb,
    '[
      "Pro 8-Electrode Smart Scale",
      "USB-C charging cable (to be confirmed)",
      "Quick start guide"
    ]'::jsonb,
    '[
      {"step": 1, "title": "Charge and place", "detail": "Charge via USB-C and set the scale on a flat, hard surface."},
      {"step": 2, "title": "Pair with Unique Health", "detail": "Open the Unique Health app and connect over Bluetooth and WiFi."},
      {"step": 3, "title": "Step on barefoot", "detail": "Stand on the foot electrodes and hold the handle electrodes evenly until the reading completes."}
    ]'::jsonb,
    '[
      {"q": "Which app does Pro 8-Electrode use?", "a": "Works with the Unique Health app on iOS and Android. This store is not affiliated with Unique Health."},
      {"q": "Is this a medical device?", "a": "No. Not a medical device. Readings are estimates intended for general wellness tracking."},
      {"q": "Does it require WiFi every time?", "a": "It supports both WiFi and Bluetooth syncing with automatic user recognition."}
    ]'::jsonb,
    array['body-scale', '8-electrode', 'dual-frequency', 'wifi'],
    'Pro 8-Electrode Smart Body Scale — Works with Unique Health',
    '8-electrode, dual-frequency smart body composition scale with 57 metrics in the Unique Health app, heart rate, WiFi + Bluetooth, and USB-C charging.',
    (select id from col_body),
    1
  on conflict (slug) do nothing
  returning id
)
insert into public.product_variants (product_id, title, sku, price, compare_at_price, cost, stock_quantity, low_stock_threshold, options, is_default, sort_order)
select id, 'Graphite Matte (Placeholder)', 'CAL-PRO8-BLK', 29500, 34000, 18000, 15, 5, '{"finish": "Graphite Matte"}'::jsonb, true, 1
from p1
on conflict (sku) do nothing;

insert into public.product_media (product_id, media_type, url, alt_text, is_placeholder, sort_order)
select p.id, 'image', '/products/pro-8-electrode-1.jpg', 'Pro 8-Electrode smart body scale with Unique Health app', false, 1
from public.products p
where p.slug = 'pro-8-electrode'
  and not exists (select 1 from public.product_media pm where pm.product_id = p.id);

-- Product 2: Handle Edition
with col_body as (
  select id from public.collections where slug = 'body-scales' limit 1
),
p2 as (
  insert into public.products (
    slug,
    title,
    subtitle,
    category,
    status,
    story_template,
    description_html,
    highlights,
    metrics_tabs,
    specifications,
    box_contents,
    setup_guide,
    faqs,
    tags,
    seo_title,
    seo_description,
    collection_id,
    sort_order
  )
  select
    'handle-edition',
    'Handle Edition',
    '8-electrode, dual-frequency body scale with hand grip and 7 on-screen metrics.',
    'body',
    'active',
    'handle_edition',
    '<p>Handle Edition pairs an 8-electrode retractable hand grip with an informative on-scale display showing weight, heart rate, BMI, body fat, muscle mass, body water, and a 14-day weight trend—while syncing 57 metrics including segmental fat and muscle analysis to the Unique Health app.</p><p><strong>Not a medical device. Readings are estimates.</strong></p>',
    '[
      {"title": "Hand grip 8-electrode sensing", "detail": "Dual-frequency segmental fat and muscle analysis across arms, legs, and torso."},
      {"title": "7 readouts right on the scale", "detail": "View weight, heart rate, BMI, body fat, muscle mass, body water, and 14-day weight trend without opening your phone."},
      {"title": "57 metrics in Unique Health", "detail": "Full segmental and whole-body trend history synced over WiFi + Bluetooth."}
    ]'::jsonb,
    '[
      {
        "tab": "On-Screen Metrics",
        "segment": "whole_body",
        "metrics": ["Weight", "Heart Rate", "BMI", "Body Fat", "Muscle Mass", "Body Water", "14-Day Weight Trend"]
      },
      {
        "tab": "Segmental Muscle",
        "segment": "arms",
        "metrics": ["Left Arm Muscle", "Right Arm Muscle", "Trunk Muscle", "Left Leg Muscle", "Right Leg Muscle"]
      },
      {
        "tab": "Segmental Fat",
        "segment": "legs",
        "metrics": ["Left Arm Fat", "Right Arm Fat", "Trunk Fat", "Left Leg Fat", "Right Leg Fat"]
      }
    ]'::jsonb,
    '[
      {"label": "Electrode architecture", "value": "8-electrode, dual-frequency, with hand grip"},
      {"label": "App metrics", "value": "57 metrics in the Unique Health app, including segmental fat and muscle analysis"},
      {"label": "On-screen metrics", "value": "Weight, heart rate, BMI, body fat, muscle mass, body water, 14-day weight trend"},
      {"label": "Connectivity", "value": "WiFi + Bluetooth"},
      {"label": "Maximum capacity", "value": null},
      {"label": "Power", "value": null},
      {"label": "Dimensions & weight", "value": null},
      {"label": "Warranty period", "value": null}
    ]'::jsonb,
    '[
      "Handle Edition Smart Scale with integrated hand grip",
      "Quick start guide"
    ]'::jsonb,
    '[
      {"step": 1, "title": "Position on a hard floor", "detail": "Place the scale on tile, wood, or concrete away from carpets."},
      {"step": 2, "title": "Connect Unique Health", "detail": "Pair once via Bluetooth and configure WiFi for automatic syncing."},
      {"step": 3, "title": "Hold the grip steady", "detail": "Step onto the platform barefoot and raise the hand grip slightly away from your sides."}
    ]'::jsonb,
    '[
      {"q": "What can I see directly on the scale screen?", "a": "Weight, heart rate, BMI, body fat, muscle mass, body water, and your 14-day weight trend."},
      {"q": "Does it support segmental analysis?", "a": "Yes, 57 metrics in the Unique Health app including segmental fat and muscle analysis."}
    ]'::jsonb,
    array['body-scale', 'handle-edition', 'segmental', 'wifi'],
    'Handle Edition Smart Body Scale — On-Screen Trends & 57 App Metrics',
    '8-electrode, dual-frequency body scale with hand grip, 7 on-screen metrics including 14-day weight trend, and 57 metrics in the Unique Health app.',
    (select id from col_body),
    2
  on conflict (slug) do nothing
  returning id
)
insert into public.product_variants (product_id, title, sku, price, compare_at_price, cost, stock_quantity, low_stock_threshold, options, is_default, sort_order)
select id, 'Slate Teal (Placeholder)', 'CAL-HNDL-TEL', 24500, 28000, 15000, 18, 5, '{"finish": "Slate Teal"}'::jsonb, true, 1
from p2
on conflict (sku) do nothing;

insert into public.product_media (product_id, media_type, url, alt_text, is_placeholder, sort_order)
select p.id, 'image', '/products/handle-edition-1.jpg', 'MORILVIA Handle Edition smart scale with integrated handle display', false, 1
from public.products p
where p.slug = 'handle-edition'
  and not exists (select 1 from public.product_media pm where pm.product_id = p.id);

-- Product 3: Smart Food Scale
with col_nutr as (
  select id from public.collections where slug = 'nutrition-scales' limit 1
),
p3 as (
  insert into public.products (
    slug,
    title,
    subtitle,
    category,
    status,
    story_template,
    description_html,
    highlights,
    metrics_tabs,
    specifications,
    box_contents,
    setup_guide,
    faqs,
    tags,
    seo_title,
    seo_description,
    collection_id,
    sort_order
  )
  select
    'smart-food-scale',
    'Smart Food Scale',
    'TFT nutrition scale pairing with the Unique Health app for 28 nutrients.',
    'nutrition',
    'active',
    'smart_food_scale',
    '<p>Smart Food Scale combines a clear TFT display with Weighing and Food Library modes across 7 measurement units and instant tare. Track 10 common nutrition metrics directly on the scale and log 28 nutrients with daily goals inside the Unique Health app.</p><p><strong>Not a medical device. Readings are estimates.</strong></p>',
    '[
      {"title": "TFT display + 10 on-scale metrics", "detail": "See key calories and macros on the scale while logging 28 nutrients in the Unique Health app."},
      {"title": "Weighing & food library modes", "detail": "Switch effortlessly between raw weight and built-in food library lookup with daily goal tracking."},
      {"title": "7 units + instant tare", "detail": "Measure across 7 units and zero out bowls or containers with one tap."}
    ]'::jsonb,
    '[
      {
        "tab": "On-Scale (10 Common)",
        "segment": "nutrition_core",
        "metrics": ["Calories", "Protein", "Carbohydrates", "Total Fat", "Dietary Fiber", "Sugar", "Sodium", "Cholesterol", "Calcium", "Iron"]
      },
      {
        "tab": "App Log (28 Nutrients)",
        "segment": "nutrition_full",
        "metrics": ["Calories", "Protein", "Carbs", "Fat", "Vitamins", "Minerals", "Daily Goal Progress", "28-Nutrient Breakdown in Unique Health"]
      }
    ]'::jsonb,
    '[
      {"label": "Display", "value": "TFT display"},
      {"label": "App compatibility", "value": "Pairs with the Unique Health app"},
      {"label": "Nutrients tracked", "value": "28 nutrients in the app food log; 10 common metrics on the scale"},
      {"label": "Nutrient groups", "value": "Calories, protein, carbs, fat, vitamins, minerals; daily goals"},
      {"label": "Modes", "value": "Weighing and food library modes"},
      {"label": "Units", "value": "7 units"},
      {"label": "Tare function", "value": "Supported"},
      {"label": "Maximum capacity", "value": null},
      {"label": "Measurement increment", "value": null},
      {"label": "Power & battery", "value": null},
      {"label": "Warranty period", "value": null}
    ]'::jsonb,
    '[
      "Smart Food Scale (TFT Display)",
      "Quick start guide"
    ]'::jsonb,
    '[
      {"step": 1, "title": "Place on a flat counter", "detail": "Set the Smart Food Scale on a level kitchen surface."},
      {"step": 2, "title": "Pair with Unique Health", "detail": "Open the food log in the Unique Health app to sync ingredients and daily goals."},
      {"step": 3, "title": "Tare and weigh", "detail": "Tap tare with your bowl on the platform, pick your unit or food library mode, and log."}
    ]'::jsonb,
    '[
      {"q": "How many nutrients does it log?", "a": "The scale shows 10 common metrics on its TFT display, while the Unique Health app food log tracks 28 nutrients including calories, macros, vitamins, and minerals."},
      {"q": "Can I use it without opening the app?", "a": "Yes. Both standard Weighing mode (7 units + tare) and Food Library mode work directly on the TFT display."}
    ]'::jsonb,
    array['nutrition-scale', 'food-scale', 'tft-display'],
    'Smart Food Scale — TFT Display & 28 Nutrients in Unique Health',
    'Smart nutrition scale with TFT display, 10 on-scale metrics, 28 nutrients in the Unique Health app, 7 units, tare, and food library mode.',
    (select id from col_nutr),
    3
  on conflict (slug) do nothing
  returning id
)
insert into public.product_variants (product_id, title, sku, price, compare_at_price, cost, stock_quantity, low_stock_threshold, options, is_default, sort_order)
select id, 'Brushed Mist (Placeholder)', 'CAL-FOOD-TFT', 9500, 11500, 5800, 24, 5, '{"finish": "Brushed Mist"}'::jsonb, true, 1
from p3
on conflict (sku) do nothing;

insert into public.product_media (product_id, media_type, url, alt_text, is_placeholder, sort_order)
select p.id, 'image', '/products/smart-food-scale-1.jpg', 'Smart Food Scale with TFT display and app tracking', false, 1
from public.products p
where p.slug = 'smart-food-scale'
  and not exists (select 1 from public.product_media pm where pm.product_id = p.id);

-- CMS Site Content
insert into public.site_content (key, slug, seo_title, seo_description, content, is_published)
values
  (
    'announcement_bar',
    null,
    null,
    null,
    '{
      "enabled": false,
      "text": "",
      "link_label": "",
      "link_href": ""
    }'::jsonb,
    true
  ),
  (
    'hero',
    null,
    null,
    null,
    '{
      "eyebrow": "Body & nutrition precision",
      "headline": "Know what changes beneath the number.",
      "subheadline": "Two 8-electrode body composition scales and a TFT smart food scale engineered for calm, daily tracking. Works with the Unique Health app.",
      "primary_cta_label": "Shop scales",
      "primary_cta_href": "/shop",
      "secondary_cta_label": "Compare models",
      "secondary_cta_href": "/#compare",
      "disclaimer": "Not a medical device. Readings are estimates."
    }'::jsonb,
    true
  ),
  (
    'home_sections',
    null,
    'Unique Scales — Smart Body Composition & Nutrition Scales',
    'Shop 8-electrode dual-frequency body scales and our TFT smart food scale. Works with the Unique Health app.',
    '{
      "how_it_works": [
        {"step": "Step on or weigh", "detail": "8-electrode body sensing or 7-unit kitchen weighing with instant tare."},
        {"step": "Sync automatically", "detail": "Body scales connect over WiFi + Bluetooth; the food scale pairs directly with Unique Health."},
        {"step": "Track trends calmly", "detail": "Review 57 body metrics or 28 food nutrients against daily goals."}
      ],
      "home_faqs": [
        {"q": "Are these scales medical devices?", "a": "No. Not a medical device. Readings are estimates for personal fitness and nutrition awareness."},
        {"q": "Are you affiliated with Unique Health?", "a": "No. Our scales work with the Unique Health app, and this store operates independently."},
        {"q": "Which payment methods are accepted?", "a": "Cash on Delivery and Bank Transfer across Pakistan."}
      ]
    }'::jsonb,
    true
  ),
  (
    'menus',
    null,
    null,
    null,
    '{
      "header": [
        {"label": "Shop", "href": "/shop"},
        {"label": "Pro 8-Electrode", "href": "/products/pro-8-electrode"},
        {"label": "Handle Edition", "href": "/products/handle-edition"},
        {"label": "Smart Food Scale", "href": "/products/smart-food-scale"},
        {"label": "Track Order", "href": "/track-order"}
      ],
      "footer_company": [
        {"label": "About", "href": "/about"},
        {"label": "Contact", "href": "/contact"},
        {"label": "Track Order", "href": "/track-order"}
      ],
      "footer_policies": [
        {"label": "Returns & Warranty", "href": "/returns"},
        {"label": "Privacy Policy", "href": "/privacy"},
        {"label": "Terms of Service", "href": "/terms"}
      ]
    }'::jsonb,
    true
  ),
  (
    'page_about',
    'about',
    'About Unique Scales — Smart Body & Nutrition Scales',
    'Learn about our lineup of 8-electrode body composition scales and smart nutrition scale compatible with the Unique Health app.',
    '{
      "title": "About Unique Scales",
      "body": "<p>Unique Scales builds focused, everyday instruments for home body composition and kitchen nutrition tracking. All three scales work with the Unique Health app (this store is not affiliated with Unique Health).</p><p>Not a medical device. Readings are estimates.</p>"
    }'::jsonb,
    true
  ),
  (
    'page_contact',
    'contact',
    'Contact Us — Unique Scales',
    'Get in touch with our team for order support, bank transfer verification, or product specifications.',
    '{
      "title": "Contact",
      "intro": "Have a question about an order, product availability, or setup? Send us a message below."
    }'::jsonb,
    true
  ),
  (
    'page_privacy',
    'privacy',
    'Privacy Policy — Unique Scales',
    'How Unique Scales handles order, shipping, and account information.',
    '{
      "title": "Privacy Policy",
      "body": "<p>We collect only the contact, shipping, and order details needed to fulfil your purchase and send order status notifications. We do not store body composition or nutrition logs—your scale readings sync directly with the Unique Health app.</p>"
    }'::jsonb,
    true
  ),
  (
    'page_terms',
    'terms',
    'Terms of Service — Unique Scales',
    'Terms governing purchases, pricing, and product disclaimers on Unique Scales.',
    '{
      "title": "Terms of Service",
      "body": "<p>All scales sold in this store are consumer wellness tools. Not a medical device. Readings are estimates. Prices are listed in PKR unless updated in store settings.</p>"
    }'::jsonb,
    true
  ),
  (
    'page_returns',
    'returns',
    'Returns & Warranty — Unique Scales',
    'Return eligibility and warranty information for Unique Scales smart scales.',
    '{
      "title": "Shipping, Returns & Warranty",
      "body": "<p>Unused items in original packaging may be requested for return within the store return window. Warranty terms and specific return window details can be updated by the store owner in Admin Content.</p>"
    }'::jsonb,
    true
  )
on conflict (key) do nothing;
