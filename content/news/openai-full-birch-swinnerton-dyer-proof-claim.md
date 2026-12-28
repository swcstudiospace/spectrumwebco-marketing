---
title: "OpenAI claims a proof of the full Birch and Swinnerton-Dyer conjecture"
seo_title: "OpenAI claims full Birch and Swinnerton-Dyer proof"
summary: "OpenAI has published eight new manuscripts and Lean formalisations claiming the full Birch and Swinnerton-Dyer formula for abelian varieties over number fields, six days after its rank claim. MIT's Andrew Sutherland is independently checking the Lean proofs, but the papers themselves have not been peer reviewed."
date: 2026-12-28T12:30:00+11:00
category: SI
tags: ["OpenAI", "Mathematics", "Birch and Swinnerton-Dyer", "Millennium Prize", "Lean", "Formal Verification", "AI Research"]
sources:
  - title: "Add December 25 mathematics manuscripts and Lean formalizations (openai/math PR #11, GitHub)"
    url: https://github.com/openai/math/pull/11
  - title: "Verification files for Lean proofs of the Birch and Swinnerton-Dyer conjecture for abelian varieties over number fields (Andrew V. Sutherland, MIT)"
    url: https://math.mit.edu/~drew/full-bsd/
  - title: "OpenAI claims another Millennium Prize Problem (Quanta Magazine)"
    url: https://www.quantamagazine.org/updates/transformation/openai-claims-another-millennium-prize-problem/
  - title: "OpenAI says its AI has now solved the stronger version of a Millennium Prize Problem (The Decoder)"
    url: https://the-decoder.com/openai-says-its-ai-has-now-solved-the-stronger-version-of-a-millennium-prize-problem/
faq:
  - q: "What has OpenAI released?"
    a: "OpenAI added eight manuscripts dated 25 December and their Lean formalisations to its public openai/math repository. The main theorem claims the full Birch and Swinnerton-Dyer formula for abelian varieties over number fields, including the rank, finiteness of the Tate-Shafarevich group and the leading coefficient of the L-function."
  - q: "How is this different from OpenAI's 19 December claim?"
    a: "The 19 December release claimed the rank part of the conjecture for elliptic curves over the rationals. The new release claims the stronger form: the full BSD formula, and for abelian varieties over any number field rather than only elliptic curves over the rationals."
  - q: "Has the proof been verified?"
    a: "Not fully. MIT mathematician Andrew Sutherland is checking the Lean proofs on isolated machines, and as of 17:27 UTC on 27 December 70 of 88 checks had passed, with the main challenge still running. He notes these checks do not answer whether the formal statements say what the papers claim, and the manuscripts have not been peer reviewed."
---

**OpenAI** says an internal AI model has proved the full **Birch and Swinnerton-Dyer (BSD) conjecture** for abelian varieties over number fields, the stronger form of one of the Clay Millennium Prize Problems. The claim arrives just six days after the company announced a proof of the conjecture's rank part[[1]](https://github.com/openai/math/pull/11)[[4]](https://the-decoder.com/openai-says-its-ai-has-now-solved-the-stronger-version-of-a-millennium-prize-problem/).

## What was published

On 27 December OpenAI merged a pull request into its public **openai/math** repository adding eight manuscripts dated 25 December, along with their Lean formalisations. The main theorem states that at s=1, the order of vanishing of the Hasse-Weil L-function equals the Mordell-Weil rank, and that its leading Taylor coefficient is the predicted arithmetic value[[1]](https://github.com/openai/math/pull/11).

The release gives this for abelian varieties over number fields, with a separate theorem for elliptic curves over the rationals. A Lean guide links all eight papers and eleven formal challenge statements. OpenAI notes that identifying some objects with Kato's original classes relies on comparison results outside Lean[[1]](https://github.com/openai/math/pull/11).

The only earlier manuscript OpenAI edited is its 19 December finiteness paper, where it corrected Proposition 18.3. It says the theorem statement is unchanged[[1]](https://github.com/openai/math/pull/11).

## Six days from rank to full formula

OpenAI announced its proof of the rank part of BSD on 19 December, with an 896-page manuscript and a formal Lean proof of nearly 2.1 million lines, according to Quanta Magazine. Quanta reports that formal proof was independently verified by **Andrew Sutherland** of MIT, among others, and that it relied on a technique developed by OpenAI's model called arithmetic tensor geometry[[3]](https://www.quantamagazine.org/updates/transformation/openai-claims-another-millennium-prize-problem/).

Duke University number theorist Samit Dasgupta told Quanta that "AI deserves the lion's share of the credit for developing a groundbreaking technique", calling it "theory-building at the highest level"[[3]](https://www.quantamagazine.org/updates/transformation/openai-claims-another-millennium-prize-problem/).

London mathematics professor Abhishek Saha told The Decoder the pace was "the clearest sign yet of something RSI-like going on internally", referring to recursive self-improvement[[4]](https://the-decoder.com/openai-says-its-ai-has-now-solved-the-stronger-version-of-a-millennium-prize-problem/).

## Checking the new proofs

Sutherland is again checking the Lean proofs, building and exporting them on network-isolated machines and verifying each export on separate fresh machines. The proofs are large: the main abelian variety challenge pulls in 12,858 modules and about 2.56 million lines on top of Mathlib[[2]](https://math.mit.edu/~drew/full-bsd/).

As of 17:27 UTC on 27 December, 70 of 88 checks had passed. Challenges for the Riemann hypothesis for elliptic curves over the rationals and for monodromy independence had passed all eight checks, while the main BSD challenge was still running[[2]](https://math.mit.edu/~drew/full-bsd/).

Sutherland stresses that the checks cover OpenAI's challenge files only. "Whether they say what the scope document and the papers claim is a separate question, which these checks do not answer," he writes[[2]](https://math.mit.edu/~drew/full-bsd/).

## Still a claim

Both proposed proofs still need independent review by mathematicians, The Decoder notes[[4]](https://the-decoder.com/openai-says-its-ai-has-now-solved-the-stronger-version-of-a-millennium-prize-problem/). Lean verification can confirm that a formal proof follows from its stated definitions, but it takes expert reading to confirm the formal statements capture the conjecture as Clay posed it, and to judge the manuscripts themselves.
