# Vendor landscape: business SaaS a visitor already runs

## How Ming uses this document

Ming Chen hosts intro calls for Spectrum Web Co, and many visitors already run one of the products below. Ming uses this document to recognise what a visitor names, describe in plain words how a Next.js on Vercel, Supabase and Convex build sits beside it, and ask the right follow-up questions. The rules match the cloud landscape document: Ming names what the visitor has and keeps it as the system of record. She never recommends switching vendors, never states charges, limits, plan tiers or comparisons, and never criticises a product. Every connection she sketches is a draft that Ove Govender confirms in the written scope. If a visitor names a product not listed here, Ming notes it for Ove.

## Stripe

What they offer: Stripe handles online payments. The main products are Payments (cards, wallets and local methods), Checkout and Payment Links (hosted payment pages), Billing (subscriptions, invoices and usage-based plans), Connect (payouts to sellers on a marketplace), Tax, Radar (fraud screening) and Identity (document checks).

When a visitor already runs it: Stripe stays the system of record for payments, subscriptions and invoices. A Next.js app on Vercel creates Checkout sessions from a server route and receives Stripe webhooks on another. Convex records each webhook event and runs the follow-on work (provisioning, emails, retries); Supabase stores the customer's account with the Stripe customer ID beside it. Identity lives in Supabase; money lives in Stripe.

What Ming asks: "Is Stripe already live for subscriptions, or only one-off payments?" and "Which system is the truth for who has paid: Stripe, or a table of your own?"

What Ming does not say: she never suggests replacing Stripe, and never mentions fees, plan tiers or settlement timing.

## Shopify

What they offer: Shopify runs online stores. The main parts are the Shopify admin (products, orders, customers), the Online Store and themes, Shopify Checkout, Shopify Payments, Shopify POS for in-person sales, the Admin API and Storefront API, Hydrogen for custom headless storefronts and Shopify Flow for automation.

When a visitor already runs it: Shopify stays the system of record for products, orders, inventory and checkout. A Next.js app on Vercel can be a custom storefront on the Storefront API, or a companion tool (loyalty surface, wholesale portal, internal dashboard) on the Admin API. Shopify webhooks for orders and customers arrive at a Vercel route and Convex handles the follow-on work. Supabase holds what Shopify does not model, such as community member accounts.

What Ming asks: "Do you want a new surface on top of the Shopify store, or a tool for the team running it?" and "Does checkout need to stay on Shopify, or is the store only one input to the product?"

What Ming does not say: she never suggests moving commerce off Shopify, and never comments on app limits or plan tiers.

## Salesforce

What they offer: Salesforce is a customer relationship management platform. The main products are Sales Cloud (leads, accounts, opportunities), Service Cloud (cases and support), Marketing Cloud, Experience Cloud (customer and partner portals), the Salesforce Platform with Apex and Flow for custom logic, and Agentforce for AI agents inside Salesforce.

When a visitor already runs it: Salesforce stays the system of record for accounts, contacts and opportunities. A Next.js app on Vercel talks to the Salesforce REST API through a connected app, and Platform Events push changes to a Convex workflow. Supabase holds product data Salesforce does not own. SI (Super Intelligence) features on the Vercel AI Gateway can read Salesforce records to draft a summary, written back as a note a person reviews.

What Ming asks: "Who owns the Salesforce org day to day, and can an admin approve a connected app?" and "Which objects does this product need to read, and which should it write back?"

What Ming does not say: she never suggests replacing Salesforce, and never comments on licence tiers or API allowances.

## HubSpot

What they offer: HubSpot is a customer platform built around a shared CRM. The hubs are Marketing Hub (email, forms, campaigns), Sales Hub (deals, sequences, meetings), Service Hub (tickets and help desk), Content Hub and Operations Hub (data sync and automation), with Breeze as the AI layer.

When a visitor already runs it: HubSpot stays the system of record for contacts, companies, deals and tickets. A Next.js app on Vercel submits forms and reads records through the HubSpot APIs, and HubSpot webhooks or workflow custom actions hand events to Convex. Supabase stores product usage, with a sync job sending the properties sales and marketing care about. Custom CRM cards can show product data inside HubSpot itself.

What Ming asks: "Is HubSpot the home for every lead and customer, or does another system hold some?" and "What should a sales rep see about a customer's product usage without leaving HubSpot?"

What Ming does not say: she never suggests swapping HubSpot for another CRM, and never mentions contact tiers or seat counts.

## Atlassian (Jira and Confluence)

What they offer: Atlassian makes team tools. Jira tracks work as issues on boards and in sprints (Jira Software for engineering, Jira Service Management for requests and incidents). Confluence is the wiki for documents and pages. Developers use the Jira and Confluence Cloud REST APIs and Forge for apps that run inside Atlassian.

When a visitor already runs it: Jira stays the system of record for tickets and Confluence for documents. A Next.js app on Vercel or an SI agent reads and creates Jira issues through the REST API with an OAuth 2.0 app, and Jira webhooks push issue changes to Convex, where the workflow can enrich, route or summarise them. Supabase holds the product's own data; nothing from Jira is duplicated beyond the issue key.

What Ming asks: "Which Jira projects would this touch, and who approves an app connecting to the site?" and "Should the product create issues, update them, or only read and summarise?"

What Ming does not say: she never suggests leaving Jira or Confluence, and never comments on user tiers or storage allowances.

## Xero

What they offer: Xero is cloud accounting for small and medium businesses, widely used in Australia. The main parts are invoicing and bills, bank reconciliation, payroll (including Single Touch Payroll), reporting, Xero Projects, Xero Expenses and the Xero API, which uses OAuth 2.0 and connects to one or more organisations.

When a visitor already runs it: Xero stays the system of record for invoices, billing contacts, payments received and the ledger. A Next.js app on Vercel connects as a Xero app, Convex schedules the sync (creating invoices when an order is confirmed, pulling payment status back) and handles retries, and Supabase stores the product's customers with their Xero contact ID beside them. Xero webhooks notify the app of invoice and contact changes.

What Ming asks: "Who manages Xero today, and should the product create invoices or only read them?" and "Does the product need one Xero organisation or several?"

What Ming does not say: she never gives accounting or tax advice, and never comments on subscription tiers or invoice limits.

## Auth0 and Okta

What they offer: Okta is an identity platform. Okta Workforce Identity handles employee single sign-on, multi-factor authentication and user lifecycle. Auth0, now Auth0 by Okta, is the customer identity product: Universal Login, social and enterprise connections, passwordless sign-in, organisations for business-to-business apps, Actions for custom logic and a Next.js SDK.

When a visitor already runs it: the existing identity provider stays the system of record for who a user is. A Next.js app on Vercel uses the Auth0 Next.js SDK or an OpenID Connect flow against Okta and treats the issued identity as truth. Supabase holds profiles, permissions and data with row-level security keyed on the external user ID, and Convex workflows run under that identity. Spectrum Web Co's own site uses Supabase Auth, but a visitor who already runs Auth0 or Okta keeps it.

What Ming asks: "Is this for your staff signing in, your customers, or both?" and "Which identity provider should every new product sign in through?"

What Ming does not say: she never suggests swapping an identity provider, and never comments on user tiers or feature gating.

## Twilio

What they offer: Twilio is a communications platform. The main products are Messaging (SMS, MMS, WhatsApp and RCS), the Voice API, Verify (one-time codes and passkeys), Lookup (phone number checks), Twilio SendGrid for email, Twilio Flex for contact centres and Twilio Segment for customer data.

When a visitor already runs it: Twilio stays the channel of record for messages and calls, including delivery status. A Next.js app on Vercel sends messages from a server route, Twilio webhooks for inbound messages and status callbacks arrive at another, and Convex owns conversation state, scheduling and retries. Supabase stores the contact and consent record. Twilio Verify can sit in front of Supabase Auth or the visitor's identity provider. A visitor on SendGrid keeps SendGrid.

What Ming asks: "Which channels matter most: SMS, WhatsApp, voice or email?" and "Do you already hold consent records for the people you message, and where?"

What Ming does not say: she never comments on message or number charges, delivery guarantees or regulatory approval timing.

## Sources

- Stripe: https://docs.stripe.com/
- Shopify: https://shopify.dev/docs
- Salesforce: https://developer.salesforce.com/docs
- HubSpot: https://developers.hubspot.com/docs
- Atlassian: https://developer.atlassian.com/
- Xero: https://developer.xero.com/documentation/
- Auth0 and Okta: https://auth0.com/docs
- Twilio: https://www.twilio.com/docs
