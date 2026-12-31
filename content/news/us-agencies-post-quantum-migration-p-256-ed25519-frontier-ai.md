---
title: "US agencies name P-256 and Ed25519 among the algorithms to move off first after frontier AI maths discoveries"
seo_title: "US names P-256, Ed25519 in post-quantum migration call"
seo_description: "The NSA, CISA, NIST, ODNI and ONCD have listed the public-key algorithms to migrate first after frontier AI maths discoveries, including P-256 and Ed25519."
summary: "Five US government bodies, including the NSA, CISA and NIST, have followed up their December warning about frontier AI and cryptography with a specific list. DSA, deprecated Diffie-Hellman groups and pairing-based cryptography should be mitigated immediately, and prime-field elliptic curves other than P-384 and P-521 should be moved to post-quantum standards on an accelerated timeline."
date: 2027-01-01T09:55:00+11:00
category: SI
tags: ["Cryptography", "Post-Quantum Cryptography", "CISA", "NSA", "NIST", "Cybersecurity", "United States"]
sources:
  - title: "USG Follow-Up Joint Statement on Post Quantum Cryptography (CISA)"
    url: https://www.cisa.gov/news-events/news/usg-follow-joint-statement-post-quantum-cryptography
  - title: "Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities (CISA)"
    url: https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities
faq:
  - q: "Which algorithms does the US government want replaced first?"
    a: "DSA, deprecated Diffie-Hellman groups such as IKE groups 22, 23 and 24, elliptic curve pairing-based cryptography, and cryptography based on prime field elliptic curves other than P-384 or P-521. The statement gives EC DH P-256, EC DSA P-256 and Ed25519 as examples of the last group."
  - q: "Which of those are the most urgent?"
    a: "The agencies say DSA, the deprecated Diffie-Hellman groups and pairing-based cryptography are the most vulnerable and should be mitigated immediately. Elliptic curve cryptography should be transitioned quickly, following NSA, NIST and CISA guidance."
  - q: "Why is this happening now?"
    a: "The agencies say mathematical discoveries by US frontier SI labs have revealed findings that pose a risk to some traditional public key cryptography. The statement does not describe the discoveries or name the labs."
  - q: "Is current encryption already broken?"
    a: "The 2 December statement said recent SI advances do not present an immediate and widespread threat to the affected cryptography. The follow-up says that assessment has not changed, but asks for migration with increased urgency."
---

The US government has named the public-key algorithms it wants organisations to move away from first, after warning in December that maths discoveries by frontier AI labs put some traditional cryptography at risk. The **USG Follow-Up Joint Statement on Post Quantum Cryptography** was released on 30 December 2026 by the **Office of the Director of National Intelligence**, the **Office of the National Cyber Director**, the **NSA**, **CISA** and **NIST**[[1]](https://www.cisa.gov/news-events/news/usg-follow-joint-statement-post-quantum-cryptography).

## The list

The agencies advise migrating these to post-quantum cryptography (PQC) on an accelerated timeline[[1]](https://www.cisa.gov/news-events/news/usg-follow-joint-statement-post-quantum-cryptography):

- **DSA** (Digital Signature Algorithm)
- **Deprecated Diffie-Hellman groups**, such as IKE groups 22, 23 and 24
- **Elliptic curve pairing-based cryptography**
- **Cryptography based on prime field elliptic curves other than P-384 or P-521**, with EC DH P-256, EC DSA P-256 and Ed25519 given as examples

The first three are described as the most vulnerable and should be **mitigated immediately**, by switching to approved cryptography, adding compensating controls that remove exposure, or layering on extra protection until updates are in place. Elliptic curve cryptography should be "quickly transitioned" in line with NSA, NIST and CISA guidance[[1]](https://www.cisa.gov/news-events/news/usg-follow-joint-statement-post-quantum-cryptography).

P-256 and Ed25519 are among the most widely used signature and key exchange schemes on the web and in devices, so the fourth item is the one with the broadest reach.

## Follow-up to the 2 December warning

On 2 December, the NSA, CISA and the Office of the National Cyber Director said the latest frontier models from US companies had shown they could solve previously unsolved maths problems, with real implications for cryptographic systems. That statement said the advances did not present "an immediate and widespread threat", but called for industry and government to upgrade quickly[[2]](https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities).

The follow-up says the assessment has not changed. It says discoveries by US frontier SI labs "have revealed novel findings that pose a risk to some traditional public key cryptography", and that the call to migrate "should be treated with an increased sense of urgency and prioritization"[[1]](https://www.cisa.gov/news-events/news/usg-follow-joint-statement-post-quantum-cryptography). It does not say which labs or which findings.

## Where to move to, and what to do first

The recommended destination is **NIST's PQC standards**. Where that is not yet possible, the agencies say industry can move to algorithms that remain approved in NIST's revised guidelines as an interim step. Owners of national security systems should move to **CNSA 2.0**, or CNSA 1.0 until 2.0 implementations are available[[1]](https://www.cisa.gov/news-events/news/usg-follow-joint-statement-post-quantum-cryptography).

For ordering the work, the statement says high-value assets come first. It also asks organisations to weigh long-term confidentiality of sensitive data, the keys behind trust infrastructure and authentication, whether a system faces the internet, and how long the change will take[[1]](https://www.cisa.gov/news-events/news/usg-follow-joint-statement-post-quantum-cryptography).

## Why it matters

Until now the guidance was general. This statement gives security teams a concrete list to search their systems for, and puts some of the most common elliptic curves on it. Teams that have been treating post-quantum migration as a 2030s project now have an official reason to start with their DSA, legacy Diffie-Hellman and P-256 or Ed25519 deployments.
