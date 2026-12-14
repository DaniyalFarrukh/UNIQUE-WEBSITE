# Admin User Guide

Welcome to your store admin panel (`/admin`). The layout and terms match Shopify so day-to-day store management is familiar.

## 1. Signing In & Roles
- Open `/admin/login` and sign in with your **Owner** or **Staff** account.
- **Owner** can manage everything including **Settings** and **Staff roles**.
- **Staff** can manage Orders, Products, Customers, Discounts, Content, and Reviews, and view Analytics, but cannot alter store settings or staff permissions.

## 2. Home & Analytics
- **Home** shows Total Sales, Orders, Average Order Value, Low Stock alerts, a daily sales chart (`7d` / `30d` / `90d`), and Recent Orders.
- **Analytics** shows sales totals and top-selling products/SKUs by date range.

## 3. Orders
- Filter orders by `All`, `Unfulfilled`, `Fulfilled`, `Paid`, or `Cancelled`, or search by order number/email.
- Open any order to:
  - Update **Payment status** (`Pending`, `Paid`, `Partially refunded`, `Refunded`, `Voided`).
  - Update **Fulfilment status** (`Unfulfilled`, `Fulfilled`) and enter a **Tracking number** — saving as `Fulfilled` emails the customer automatically with their tracking number (when enabled).
  - Post **Internal staff notes** or customer-visible timeline updates.
  - **Record refund** or **Cancel order** (asks confirmation before cancelling and emails the customer).
  - Click **Print invoice** for a clean printable invoice.

## 4. Products
- **Create / Edit / Duplicate / Archive:** Open **Products** and click any scale or **Add product**. Unsaved changes display a **Save bar** at the top.
- **Draft vs Active:** Only `Active` products appear on the storefront.
- **Media:** Drag and drop images/videos to upload, drag rows to reorder, and edit **Alt text** for SEO. Uncheck **Placeholder** once you upload your licensed product photos.
- **Specifications:** Leave a spec value blank to display `"Specifications to be confirmed"` on the storefront instead of guessing.
- **SEO & URL Slugs:** Edit **SEO title**, **SEO meta description**, and **URL slug**. Changing an existing product's slug automatically creates a **301 redirect** from the old URL.
- **Bulk Edit & Shopify CSV:** Use **Bulk edit** to update status, price, and stock inline across products, or **Import Shopify CSV** / **Export CSV** for spreadsheet updates.

## 5. Discounts
- Create **Percentage**, **Fixed (PKR)**, or **Free shipping** codes with optional minimum order, usage limit, and start/end dates. Pause or delete codes anytime.

## 6. Content & Reviews
- **Content** lets you edit the **Announcement bar**, **Home hero**, **Home sections & FAQs**, **Header/Footer menus**, and informational pages (**About**, **Contact**, **Privacy**, **Terms**, **Returns**) including page slugs and SEO tags.
- **Reviews** holds real customer submissions in a `Pending` queue until you **Approve**, **Reject**, or **Delete** them.

## 7. Settings (Owner Only)
- Update **Store name**, **Default currency (`PKR`)**, **Support email**, **Owner alert email** (receives new-order & low-stock emails), **Shipping rates**, **Cash on Delivery / Bank Transfer** instructions, **GA4 Measurement ID**, **Google Search Console token**, and **Staff roles**.
