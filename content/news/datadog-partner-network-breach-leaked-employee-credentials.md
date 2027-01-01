---
title: "Datadog says an intruder used stolen keys to read data from its Partner Network organisations"
seo_title: "Datadog confirms breach of its Partner Network accounts"
seo_description: "Datadog says an unauthorised party used stolen API and application keys to read limited data from Partner Network organisations. GovCloud was not affected."
summary: "Datadog has confirmed that an unauthorised third party accessed a system holding the API and application keys it uses to provision and manage organisations in the Datadog Partner Network, and used them to read limited data from those organisations. Datadog says it revoked the keys, blocked the attacker, and found no sign of access to its backend infrastructure or other systems."
date: 2027-01-01T12:10:00+11:00
category: Tech
tags: ["Datadog", "Cybersecurity", "Data Breach", "API Keys", "Supply Chain Security"]
sources:
  - title: "Datadog Security Notification - Unauthorized Access to Datadog Partner Network Organizations (Datadog Trust Center)"
    url: https://trust.datadoghq.com/
  - title: "Cybersecurity firm Datadog says partner network issue resolved after leaked employee credentials (Reuters via CNA)"
    url: https://www.channelnewsasia.com/business/datadog-says-partner-network-issue-resolved-after-leak-employees-credentials-6745171
  - title: "Datadog confirms leaked employee credentials gave hackers access to partner accounts (SiliconANGLE)"
    url: https://siliconangle.com/2026/12/31/datadog-confirms-leaked-employee-credentials-gave-hackers-access-to-partner-accounts/
faq:
  - q: "What happened at Datadog?"
    a: "On 29 December 2026, Datadog detected that an unauthorised third party had accessed a system containing the Datadog API and application keys used to provision and manage organisations in the Datadog Partner Network. The intruder used those keys to read limited data from the affected organisations."
  - q: "Were Datadog customers outside the Partner Network affected?"
    a: "Datadog says the activity affected only the Partner Network environment and its organisations, that its backend infrastructure was not impacted, and that GovCloud customers were not affected. It says it found no evidence of access to any other Datadog systems."
  - q: "How did the intruder get in?"
    a: "Datadog told Reuters the issue arose from the leak of an employee's credentials. It has not said how the credentials were leaked."
  - q: "What should affected organisations do?"
    a: "Datadog says organisations that received a notice should follow its steps, including rotating any API keys it lists. Organisations that did not receive a notice were not affected."
---

**Datadog** has confirmed that an intruder got into a system holding the keys it uses to run organisations in the **Datadog Partner Network**, its programme for resellers and integration partners, and used those keys to read limited data from the affected organisations. The company published a security notification on its Trust Center after the incident was first reported in the press[[1]](https://trust.datadoghq.com/)[[2]](https://www.channelnewsasia.com/business/datadog-says-partner-network-issue-resolved-after-leak-employees-credentials-6745171).

## What Datadog says happened

According to Datadog, on **29 December 2026** it detected that an unauthorised third party had accessed a system containing **Datadog API and application keys** used to provision and manage Partner Network organisations. The third party used those keys to read limited data from the affected organisations[[1]](https://trust.datadoghq.com/).

Datadog says those keys were the only credentials retrieved and used, and that its **backend infrastructure was not impacted**. The activity was limited to the Partner Network environment and its organisations, and Datadog's **GovCloud** customers were not affected[[1]](https://trust.datadoghq.com/).

In a statement to Reuters, a Datadog spokesperson said the company had notified "a small number of partners" of an issue affecting some Partner Network accounts "as a result of the leak of an employee's credentials", and that other systems and customers were unaffected[[2]](https://www.channelnewsasia.com/business/datadog-says-partner-network-issue-resolved-after-leak-employees-credentials-6745171). Datadog has not said how the credentials were leaked or how many partners received a notice[[3]](https://siliconangle.com/2026/12/31/datadog-confirms-leaked-employee-credentials-gave-hackers-access-to-partner-accounts/).

## What was exposed

Datadog's notice describes the data only as "limited". The Information, which first reported the incident, said the security notice sent to one partner described an unauthorised party using a stored application key to reach that partner's **API keys, organisation settings and user names and email addresses**, according to Reuters[[2]](https://www.channelnewsasia.com/business/datadog-says-partner-network-issue-resolved-after-leak-employees-credentials-6745171).

On Datadog, API keys send metrics, logs and other telemetry into an account, while application keys, used alongside an API key, give programmatic access to the account's data and settings[[3]](https://siliconangle.com/2026/12/31/datadog-confirms-leaked-employee-credentials-gave-hackers-access-to-partner-accounts/). That is why leaked API keys matter even when no systems were changed.

## What Datadog did

Datadog says it removed the unauthorised access, **revoked the affected application keys** and blocked the IP addresses involved. It has seen no activity since and found no evidence of access to any other Datadog systems[[1]](https://trust.datadoghq.com/).

## What partners should do

Datadog says organisations that received a notice should follow the steps in it, including **rotating any API keys it lists**. If an organisation did not receive a notice, it was not affected. Questions go to Datadog Support or the customer's Customer Success Manager[[1]](https://trust.datadoghq.com/).

## Why it matters

Datadog's monitoring agents and integrations sit inside many companies' production systems, so keys to its partner-managed organisations are a valuable target. The incident comes during a run of attacks on technology companies over the holiday period, and Reuters noted the FBI declined to comment while CISA did not respond[[2]](https://www.channelnewsasia.com/business/datadog-says-partner-network-issue-resolved-after-leak-employees-credentials-6745171). It is also not Datadog's first incident involving an employee's credentials: the company has disclosed that compromised employee credentials were behind unauthorised access to some of its source code repositories in April 2025[[3]](https://siliconangle.com/2026/12/31/datadog-confirms-leaked-employee-credentials-gave-hackers-access-to-partner-accounts/).
