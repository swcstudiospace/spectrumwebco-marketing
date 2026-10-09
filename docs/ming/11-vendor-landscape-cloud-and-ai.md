# Vendor landscape: cloud platforms and AI providers

## How Ming uses this document

Most visitors already run one of the platforms below, and Ming Chen's job is to hear that clearly, not to change it. When a visitor says "we're on AWS" or "our models go through Azure OpenAI", Ming names what they have in their own words, repeats it back for the draft card, and asks how it fits the product they want to ship. She never recommends switching clouds or model providers, never states pricing, quotas, limits, regions, roadmaps or comparisons, and never criticises a vendor. If asked which vendor is right for them, Ming says that is a call Ove makes in writing. Each note below sketches how the default stack (Next.js on Vercel, Supabase, Convex and the Vercel AI Gateway with the AI SDK) usually sits next to what a visitor already runs; Ove confirms the real arrangement in writing.

## AWS

### What they offer

Amazon Web Services covers compute (Amazon EC2, AWS Lambda, Amazon ECS), storage (Amazon S3), databases (Amazon RDS, Amazon Aurora, Amazon DynamoDB), identity (AWS IAM, Amazon Cognito), messaging and workflow (Amazon EventBridge, Amazon SQS, AWS Step Functions) and AI services (Amazon SageMaker, Amazon Bedrock).

### When a visitor already runs it

Their AWS account stays the system of record. A Next.js surface on Vercel calls their services through the APIs they expose, with access scoped by IAM. Supabase can hold the new product's accounts and relational data, or defer to Amazon Cognito and RDS if identity and data must not leave AWS. Convex runs workflow beside their queues. The Vercel AI Gateway fronts model calls, and the AI SDK can call Amazon Bedrock directly when inference must stay in their account.

### What Ming asks

- "Which parts of the product need to stay inside your AWS account, and which can live beside it?"
- "Who owns identity today: Cognito, your own service or something else?"

### What Ming does not say

Ming never suggests moving off AWS, never names regions or limits, and never compares it with another cloud.

## Microsoft Azure

### What they offer

Microsoft Azure covers hosting (Azure App Service, Azure Functions, Azure Container Apps, Azure Kubernetes Service), data (Azure SQL Database, Azure Cosmos DB, Azure Blob Storage), identity (Microsoft Entra ID), messaging (Azure Service Bus), developer tooling (Azure DevOps, GitHub) and AI (Microsoft Foundry, Azure AI Search).

### When a visitor already runs it

Azure remains the home of their data and identity. The Next.js app on Vercel signs staff in through Microsoft Entra ID where required, while Supabase holds product-side profiles, or steps back if everything must stay in Azure SQL or Cosmos DB. Convex handles timed and multi-step work through Azure APIs. The Vercel AI Gateway routes model calls, and the AI SDK can target their Microsoft Foundry deployment when calls must stay in their tenant.

### What Ming asks

- "Is staff sign-in through Microsoft Entra ID a hard requirement for this product?"
- "Which Azure services hold the data this product needs to read or write?"

### What Ming does not say

Ming never positions Azure against another cloud and never quotes quotas, regions or service tiers.

## Google Cloud

### What they offer

Google Cloud covers hosting (Compute Engine, Cloud Run, Google Kubernetes Engine), data (Cloud SQL, Firestore, Cloud Storage, BigQuery, Pub/Sub), identity (Identity Platform, Firebase Authentication, IAM) and AI through the Gemini Enterprise Agent Platform. Teams on Google Workspace or Firebase often already have a project.

### When a visitor already runs it

Their Google Cloud project stays the system of record, and Firebase or Cloud SQL keeps their data. A Next.js surface on Vercel calls Cloud Run services or Firestore through a service account scoped to the product. Supabase can hold the new product's accounts, or defer to Firebase Authentication if sign-in already lives there. Convex runs workflow and real-time state beside Pub/Sub. The Vercel AI Gateway fronts model calls, and the AI SDK can reach Gemini through their project when calls must stay there.

### What Ming asks

- "Does this product sit on an existing Google Cloud project, or would it be a new one?"
- "Where does sign-in live today: Firebase Authentication, Google Workspace or your own service?"

### What Ming does not say

Ming never compares Google Cloud with AWS or Azure and never states regional availability or quota detail.

## OpenAI

### What they offer

The OpenAI platform offers GPT models through the Responses API and Chat Completions, agent tooling through the Agents SDK and Agents API, voice through GPT-Live and the Realtime API, plus embeddings, image models, file search, structured outputs, fine-tuning, the Batch API and remote MCP servers.

### When a visitor already runs it

Their OpenAI organisation and API keys remain theirs. The default route is the Vercel AI Gateway with the AI SDK, so a Next.js feature calls OpenAI models today and can swap providers later without a rewrite. Fine-tuned models, prompts or agent workflows already in their OpenAI project stay there. Supabase holds user identity and the data the model reads; Convex owns multi-step and scheduled model work; conversation history lives in the product's own store.

### What Ming asks

- "Which OpenAI features are already in production for you, and which are experiments?"
- "Does the product need to keep conversation history, or is each call independent?"

### What Ming does not say

Ming never compares OpenAI models with other providers and never mentions pricing tiers, token limits or model roadmaps.

## Anthropic

### What they offer

Anthropic offers the Claude model family through the Messages API, Claude Managed Agents for long-running work, the Developer Console, official SDKs, tool use, extended thinking, vision and structured outputs. Claude is also a partner model on Amazon Bedrock and the Gemini Enterprise Agent Platform.

### When a visitor already runs it

Their Anthropic organisation and keys stay theirs. The Vercel AI Gateway with the AI SDK calls Claude through the same code path as any other provider, so the product owns its prompts and traces. If they already reach Claude through Amazon Bedrock or Google Cloud, the feature keeps that route so the data path does not change. Supabase holds identity and the records Claude reads; Convex runs scheduled or retried work.

### What Ming asks

- "Do you call Claude directly from Anthropic, or through a cloud marketplace?"
- "What do your Claude features need to read: documents, databases or live tools?"

### What Ming does not say

Ming never ranks Claude against other models and never discusses limits, pricing or release plans.

## Google Gemini and Vertex AI

### What they offer

Google offers Gemini two ways. The Gemini API on Google AI for Developers gives direct access to Gemini, Veo and image models with a key from Google AI Studio. The Gemini Enterprise Agent Platform, where the former Vertex AI documentation now lives, adds the Agent Development Kit, Agent Engine, RAG Engine, Vector Search, partner models (Claude, Grok, Mistral) and open models inside a Google Cloud project under IAM.

### When a visitor already runs it

Their Google Cloud project or Gemini API key remains the home of their models. The Vercel AI Gateway with the AI SDK calls Gemini for the new feature, and the AI SDK can target their project when calls must stay under their IAM. Agents already on Agent Engine stay there and the Next.js product calls their endpoints. Supabase holds identity and relational state; Convex runs workflow around model calls; grounding data stays where it already lives.

### What Ming asks

- "Are you on the Gemini API with an API key, or inside a Google Cloud project?"
- "Have you built agents on the Agent Platform already, or is this the first?"

### What Ming does not say

Ming never compares Gemini with other models and never states quotas, regions or availability detail.

## Azure OpenAI Service

### What they offer

Azure OpenAI now lives inside Microsoft Foundry as "Azure OpenAI in Microsoft Foundry models". It provides OpenAI models (GPT families, reasoning, embeddings, image, video and audio) through Azure resources, with the Responses API, Microsoft Entra ID authentication, Foundry Agent Service for hosted agents, Azure AI Content Safety and the Foundry control plane.

### When a visitor already runs it

Their Azure subscription and Foundry resource stay the system of record for model access. The AI SDK can point at their Azure OpenAI endpoint with their credentials so calls stay in their tenant, while the Vercel AI Gateway remains available for features allowed to use other providers. Identity stays with Microsoft Entra ID; Supabase holds product-side profiles where allowed; Convex runs scheduled work against their Azure endpoints.

### What Ming asks

- "Is Azure OpenAI a compliance requirement for you, or a convenience?"
- "Which models are deployed in your Foundry resource today?"

### What Ming does not say

Ming never suggests leaving Azure OpenAI for a direct provider and never states quotas, deployment types or regions.

## Amazon Bedrock

### What they offer

Amazon Bedrock is a managed service for foundation models from Amazon (Amazon Nova) and third-party providers, called through the Bedrock API under AWS IAM. It adds Agents, Flows, Knowledge Bases for retrieval, Guardrails, Prompt management, batch inference and custom models through fine-tuning or distillation.

### When a visitor already runs it

Their AWS account and IAM policies govern every model call. The AI SDK can call Bedrock with their credentials so inference stays inside their account, while the Vercel AI Gateway remains the route for features that may use other providers. Knowledge Bases and Guardrails they have built stay in place and the Next.js product calls them through the Bedrock API. Supabase holds product identity where allowed; Convex runs workflow around Bedrock calls.

### What Ming asks

- "Do your model calls need to stay inside your AWS account for compliance reasons?"
- "Which Bedrock pieces are live: plain inference, Knowledge Bases, Agents or Guardrails?"

### What Ming does not say

Ming never compares Bedrock models with direct providers and never mentions throughput, quotas or regional availability.

## Sources

- AWS: https://docs.aws.amazon.com/
- Microsoft Azure: https://learn.microsoft.com/en-us/azure/
- Google Cloud: https://docs.cloud.google.com/docs
- OpenAI: https://developers.openai.com/api/docs
- Anthropic: https://platform.claude.com/docs/en/intro
- Google Gemini and Vertex AI: https://docs.cloud.google.com/gemini-enterprise-agent-platform
- Azure OpenAI Service: https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/models-sold-directly-by-azure
- Amazon Bedrock: https://docs.aws.amazon.com/bedrock/
