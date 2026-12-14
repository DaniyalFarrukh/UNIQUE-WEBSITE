import type { StorefrontProduct } from "./queries";

const NOW = "2026-12-14T00:00:00.000Z";

export const FALLBACK_PRODUCTS: StorefrontProduct[] = [
  {
    id: "fallback-pro-8-electrode",
    slug: "pro-8-electrode",
    title: "Pro 8-Electrode",
    subtitle: "8-electrode, dual-frequency body composition scale. Works with the Unique Health app.",
    category: "body",
    status: "active",
    story_template: "pro_8_electrode",
    description_html:
      "<p>Pro 8-Electrode uses dual-frequency bioelectrical impedance across 8 electrodes to estimate full-body and segmental composition, syncing up to 57 metrics to the Unique Health app over WiFi or Bluetooth.</p><p><strong>Not a medical device. Readings are estimates.</strong></p>",
    highlights: [
      {
        title: "8-electrode dual-frequency",
        detail: "Measures upper and lower body segments rather than estimating from feet alone.",
      },
      {
        title: "57 metrics in Unique Health",
        detail:
          "Weight, BMI, body fat, muscle rate, body water, bone mass, visceral fat, protein, BMR, metabolic age, skeletal muscle, subcutaneous fat, and more.",
      },
      {
        title: "WiFi + Bluetooth sync",
        detail:
          "Automatic user recognition with automatic background sync and USB-C rechargeable battery.",
      },
      {
        title: "402 lb capacity",
        detail: "Supports up to 402 lb (about 182 kg) with integrated resting heart rate readout.",
      },
    ],
    metrics_tabs: [
      {
        tab: "Core Body",
        segment: "whole_body",
        metrics: [
          "Weight",
          "BMI",
          "Body Fat %",
          "Muscle Rate",
          "Body Water %",
          "Bone Mass",
          "Protein %",
          "BMR",
          "Metabolic Age",
        ],
      },
      {
        tab: "Deep & Visceral",
        segment: "torso",
        metrics: ["Visceral Fat", "Subcutaneous Fat", "Skeletal Muscle", "Resting Heart Rate"],
      },
      {
        tab: "Segmental Arms",
        segment: "arms",
        metrics: ["Left Arm Muscle", "Right Arm Muscle", "Left Arm Fat", "Right Arm Fat"],
      },
      {
        tab: "Segmental Legs",
        segment: "legs",
        metrics: ["Left Leg Muscle", "Right Leg Muscle", "Left Leg Fat", "Right Leg Fat"],
      },
    ],
    specifications: [
      { label: "Electrode architecture", value: "8-electrode, dual-frequency" },
      { label: "App metrics", value: "57 metrics in the Unique Health app" },
      { label: "Connectivity", value: "WiFi + Bluetooth" },
      { label: "User recognition", value: "Automatic user recognition" },
      { label: "Heart rate", value: "Supported" },
      { label: "Power", value: "USB-C rechargeable" },
      { label: "Maximum capacity", value: "402 lb (about 182 kg)" },
      { label: "Dimensions & weight", value: null },
      { label: "Display type", value: null },
      { label: "Warranty period", value: null },
    ],
    box_contents: [
      "Pro 8-Electrode Smart Scale",
      "USB-C charging cable (to be confirmed)",
      "Quick start guide",
    ],
    setup_guide: [
      {
        step: 1,
        title: "Charge and place",
        detail: "Charge via USB-C and set the scale on a flat, hard surface.",
      },
      {
        step: 2,
        title: "Pair with Unique Health",
        detail: "Open the Unique Health app and connect over Bluetooth and WiFi.",
      },
      {
        step: 3,
        title: "Step on barefoot",
        detail:
          "Stand on the foot electrodes and hold the handle electrodes evenly until the reading completes.",
      },
    ],
    faqs: [
      {
        q: "Which app does Pro 8-Electrode use?",
        a: "Works with the Unique Health app on iOS and Android. This store is not affiliated with Unique Health.",
      },
      {
        q: "Is this a medical device?",
        a: "No. Not a medical device. Readings are estimates intended for general wellness tracking.",
      },
      {
        q: "Does it require WiFi every time?",
        a: "It supports both WiFi and Bluetooth syncing with automatic user recognition.",
      },
    ],
    tags: ["body-scale", "8-electrode", "dual-frequency", "wifi"],
    seo_title: "Pro 8-Electrode Smart Body Scale — Works with Unique Health",
    seo_description:
      "8-electrode, dual-frequency smart body composition scale with 57 metrics in the Unique Health app, heart rate, WiFi + Bluetooth, and USB-C charging.",
    collection_id: null,
    sort_order: 1,
    created_at: NOW,
    updated_at: NOW,
    product_variants: [
      {
        id: "fallback-pro8-var-1",
        product_id: "fallback-pro-8-electrode",
        title: "Mint / Teal (Placeholder)",
        sku: "CAL-PRO8-BLK",
        barcode: null,
        price: 29500,
        compare_at_price: 34000,
        cost: 18000,
        stock_quantity: 15,
        low_stock_threshold: 5,
        track_inventory: true,
        options: { finish: "Mint / Teal" },
        is_default: true,
        sort_order: 1,
      },
    ],
    product_media: [
      {
        id: "fallback-pro8-img-1",
        product_id: "fallback-pro-8-electrode",
        media_type: "image",
        url: "/products/pro-8-electrode-1.jpg",
        alt_text: "Pro 8-Electrode smart body scale with Unique Health app",
        is_placeholder: false,
        sort_order: 1,
      },
      {
        id: "fallback-pro8-img-2",
        product_id: "fallback-pro-8-electrode",
        media_type: "image",
        url: "/products/pro-8-electrode-2.jpg",
        alt_text: "Pro 8-Electrode dual-frequency body composition view",
        is_placeholder: false,
        sort_order: 2,
      },
      {
        id: "fallback-pro8-img-3",
        product_id: "fallback-pro-8-electrode",
        media_type: "image",
        url: "/products/pro-8-electrode-3.jpg",
        alt_text: "Pro 8-Electrode handle electrodes detail",
        is_placeholder: false,
        sort_order: 3,
      },
    ],
  },
  {
    id: "fallback-handle-edition",
    slug: "handle-edition",
    title: "Handle Edition",
    subtitle: "8-electrode, dual-frequency body scale with hand grip and 7 on-screen metrics.",
    category: "body",
    status: "active",
    story_template: "handle_edition",
    description_html:
      "<p>Handle Edition pairs an 8-electrode retractable hand grip with an informative on-scale display showing weight, heart rate, BMI, body fat, muscle mass, body water, and a 14-day weight trend—while syncing 57 metrics including segmental fat and muscle analysis to the Unique Health app.</p><p><strong>Not a medical device. Readings are estimates.</strong></p>",
    highlights: [
      {
        title: "Hand grip 8-electrode sensing",
        detail: "Dual-frequency segmental fat and muscle analysis across arms, legs, and torso.",
      },
      {
        title: "7 readouts right on the scale",
        detail:
          "View weight, heart rate, BMI, body fat, muscle mass, body water, and 14-day weight trend without opening your phone.",
      },
      {
        title: "57 metrics in Unique Health",
        detail: "Full segmental and whole-body trend history synced over WiFi + Bluetooth.",
      },
    ],
    metrics_tabs: [
      {
        tab: "On-Screen Metrics",
        segment: "whole_body",
        metrics: [
          "Weight",
          "Heart Rate",
          "BMI",
          "Body Fat",
          "Muscle Mass",
          "Body Water",
          "14-Day Weight Trend",
        ],
      },
      {
        tab: "Segmental Muscle",
        segment: "arms",
        metrics: [
          "Left Arm Muscle",
          "Right Arm Muscle",
          "Trunk Muscle",
          "Left Leg Muscle",
          "Right Leg Muscle",
        ],
      },
      {
        tab: "Segmental Fat",
        segment: "legs",
        metrics: ["Left Arm Fat", "Right Arm Fat", "Trunk Fat", "Left Leg Fat", "Right Leg Fat"],
      },
    ],
    specifications: [
      { label: "Electrode architecture", value: "8-electrode, dual-frequency, with hand grip" },
      {
        label: "App metrics",
        value: "57 metrics in the Unique Health app, including segmental fat and muscle analysis",
      },
      {
        label: "On-screen metrics",
        value: "Weight, heart rate, BMI, body fat, muscle mass, body water, 14-day weight trend",
      },
      { label: "Connectivity", value: "WiFi + Bluetooth" },
      { label: "Maximum capacity", value: null },
      { label: "Power", value: null },
      { label: "Dimensions & weight", value: null },
      { label: "Warranty period", value: null },
    ],
    box_contents: ["Handle Edition Smart Scale with integrated hand grip", "Quick start guide"],
    setup_guide: [
      {
        step: 1,
        title: "Position on a hard floor",
        detail: "Place the scale on tile, wood, or concrete away from carpets.",
      },
      {
        step: 2,
        title: "Connect Unique Health",
        detail: "Pair once via Bluetooth and configure WiFi for automatic syncing.",
      },
      {
        step: 3,
        title: "Hold the grip steady",
        detail:
          "Step onto the platform barefoot and raise the hand grip slightly away from your sides.",
      },
    ],
    faqs: [
      {
        q: "What can I see directly on the scale screen?",
        a: "Weight, heart rate, BMI, body fat, muscle mass, body water, and your 14-day weight trend.",
      },
      {
        q: "Does it support segmental analysis?",
        a: "Yes, 57 metrics in the Unique Health app including segmental fat and muscle analysis.",
      },
    ],
    tags: ["body-scale", "handle-edition", "segmental", "wifi"],
    seo_title: "Handle Edition Smart Body Scale — On-Screen Trends & 57 App Metrics",
    seo_description:
      "8-electrode, dual-frequency body scale with hand grip, 7 on-screen metrics including 14-day weight trend, and 57 metrics in the Unique Health app.",
    collection_id: null,
    sort_order: 2,
    created_at: NOW,
    updated_at: NOW,
    product_variants: [
      {
        id: "fallback-handle-var-1",
        product_id: "fallback-handle-edition",
        title: "Graphite Black (Placeholder)",
        sku: "CAL-HNDL-TEL",
        barcode: null,
        price: 24500,
        compare_at_price: 28000,
        cost: 15000,
        stock_quantity: 18,
        low_stock_threshold: 5,
        track_inventory: true,
        options: { finish: "Graphite Black" },
        is_default: true,
        sort_order: 1,
      },
    ],
    product_media: [
      {
        id: "fallback-handle-img-1",
        product_id: "fallback-handle-edition",
        media_type: "image",
        url: "/products/handle-edition-1.jpg",
        alt_text: "MORILVIA Handle Edition smart scale with integrated handle display",
        is_placeholder: false,
        sort_order: 1,
      },
      {
        id: "fallback-handle-img-2",
        product_id: "fallback-handle-edition",
        media_type: "image",
        url: "/products/handle-edition-2.jpg",
        alt_text: "Handle Edition on-scale display metrics",
        is_placeholder: false,
        sort_order: 2,
      },
      {
        id: "fallback-handle-img-3",
        product_id: "fallback-handle-edition",
        media_type: "image",
        url: "/products/handle-edition-3.jpg",
        alt_text: "Handle Edition retractable grip detail",
        is_placeholder: false,
        sort_order: 3,
      },
    ],
  },
  {
    id: "fallback-smart-food-scale",
    slug: "smart-food-scale",
    title: "Smart Food Scale",
    subtitle: "TFT nutrition scale pairing with the Unique Health app for 28 nutrients.",
    category: "nutrition",
    status: "active",
    story_template: "smart_food_scale",
    description_html:
      "<p>Smart Food Scale combines a clear TFT display with Weighing and Food Library modes across 7 measurement units and instant tare. Track 10 common nutrition metrics directly on the scale and log 28 nutrients with daily goals inside the Unique Health app.</p><p><strong>Not a medical device. Readings are estimates.</strong></p>",
    highlights: [
      {
        title: "TFT display + 10 on-scale metrics",
        detail:
          "See key calories and macros on the scale while logging 28 nutrients in the Unique Health app.",
      },
      {
        title: "Weighing & food library modes",
        detail:
          "Switch effortlessly between raw weight and built-in food library lookup with daily goal tracking.",
      },
      {
        title: "7 units + instant tare",
        detail: "Measure across 7 units and zero out bowls or containers with one tap.",
      },
    ],
    metrics_tabs: [
      {
        tab: "On-Scale (10 Common)",
        segment: "nutrition_core",
        metrics: [
          "Calories",
          "Protein",
          "Carbohydrates",
          "Total Fat",
          "Dietary Fiber",
          "Sugar",
          "Sodium",
          "Cholesterol",
          "Calcium",
          "Iron",
        ],
      },
      {
        tab: "App Log (28 Nutrients)",
        segment: "nutrition_full",
        metrics: [
          "Calories",
          "Protein",
          "Carbs",
          "Fat",
          "Vitamins",
          "Minerals",
          "Daily Goal Progress",
          "28-Nutrient Breakdown in Unique Health",
        ],
      },
    ],
    specifications: [
      { label: "Display", value: "TFT display" },
      { label: "App compatibility", value: "Pairs with the Unique Health app" },
      {
        label: "Nutrients tracked",
        value: "28 nutrients in the app food log; 10 common metrics on the scale",
      },
      {
        label: "Nutrient groups",
        value: "Calories, protein, carbs, fat, vitamins, minerals; daily goals",
      },
      { label: "Modes", value: "Weighing and food library modes" },
      { label: "Units", value: "7 units" },
      { label: "Tare function", value: "Supported" },
      { label: "Maximum capacity", value: null },
      { label: "Measurement increment", value: null },
      { label: "Power & battery", value: null },
      { label: "Warranty period", value: null },
    ],
    box_contents: ["Smart Food Scale (TFT Display)", "Quick start guide"],
    setup_guide: [
      {
        step: 1,
        title: "Place on a flat counter",
        detail: "Set the Smart Food Scale on a level kitchen surface.",
      },
      {
        step: 2,
        title: "Pair with Unique Health",
        detail: "Open the food log in the Unique Health app to sync ingredients and daily goals.",
      },
      {
        step: 3,
        title: "Tare and weigh",
        detail:
          "Tap tare with your bowl on the platform, pick your unit or food library mode, and log.",
      },
    ],
    faqs: [
      {
        q: "How many nutrients does it log?",
        a: "The scale shows 10 common metrics on its TFT display, while the Unique Health app food log tracks 28 nutrients including calories, macros, vitamins, and minerals.",
      },
      {
        q: "Can I use it without opening the app?",
        a: "Yes. Both standard Weighing mode (7 units + tare) and Food Library mode work directly on the TFT display.",
      },
    ],
    tags: ["nutrition-scale", "food-scale", "tft-display"],
    seo_title: "Smart Food Scale — TFT Display & 28 Nutrients in Unique Health",
    seo_description:
      "Smart nutrition scale with TFT display, 10 on-scale metrics, 28 nutrients in the Unique Health app, 7 units, tare, and food library mode.",
    collection_id: null,
    sort_order: 3,
    created_at: NOW,
    updated_at: NOW,
    product_variants: [
      {
        id: "fallback-food-var-1",
        product_id: "fallback-smart-food-scale",
        title: "Brushed Steel (Placeholder)",
        sku: "CAL-FOOD-TFT",
        barcode: null,
        price: 9500,
        compare_at_price: 11500,
        cost: 5800,
        stock_quantity: 24,
        low_stock_threshold: 5,
        track_inventory: true,
        options: { finish: "Brushed Steel" },
        is_default: true,
        sort_order: 1,
      },
    ],
    product_media: [
      {
        id: "fallback-food-img-1",
        product_id: "fallback-smart-food-scale",
        media_type: "image",
        url: "/products/smart-food-scale-1.jpg",
        alt_text: "Smart Food Scale with TFT display and app tracking",
        is_placeholder: false,
        sort_order: 1,
      },
      {
        id: "fallback-food-img-2",
        product_id: "fallback-smart-food-scale",
        media_type: "image",
        url: "/products/smart-food-scale-2.jpg",
        alt_text: "Smart Food Scale nutrition breakdown view",
        is_placeholder: false,
        sort_order: 2,
      },
      {
        id: "fallback-food-img-3",
        product_id: "fallback-smart-food-scale",
        media_type: "image",
        url: "/products/smart-food-scale-3.jpg",
        alt_text: "Smart Food Scale kitchen weighing view",
        is_placeholder: false,
        sort_order: 3,
      },
    ],
  },
];
