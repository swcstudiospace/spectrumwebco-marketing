---
title: "Google audit finds a root backdoor in Debian's anacron package"
seo_title: "Root backdoor found in anacron, the Linux scheduler"
summary: "Google security researchers say anacron versions 2.3-46 through 2.3-53 carried a hidden backdoor that could run a specific payload as root. Debian has reverted the change in 2.3-53.1."
date: 2026-12-25T14:00:00+11:00
category: Tech
tags: ["Linux", "Debian", "Ubuntu", "anacron", "Supply chain security", "Backdoor"]
sources:
  - title: "backdoor in upstream anacron since Dec 2025 (Google Security, oss-security)"
    url: https://www.openwall.com/lists/oss-security/2026/12/24/12
  - title: "anacron 2.3-53.1 changelog (Debian)"
    url: https://tracker.debian.org/media/packages/a/anacron/changelog-2.3-53.1
  - title: "anacron source package versions (Debian Security Tracker)"
    url: https://security-tracker.debian.org/tracker/source-package/anacron
  - title: "Bug 2194102: backdoor shipped in stonking and tenacious (Ubuntu, Launchpad)"
    url: https://bugs.launchpad.net/ubuntu/+source/anacron/+bug/2194102
faq:
  - q: "Which anacron versions are affected?"
    a: "Google Security lists 2.3-46 through 2.3-53. Ubuntu has also opened a bug for its Stonking and Tenacious releases."
  - q: "Is Debian stable affected?"
    a: "The Debian Security Tracker lists bookworm at 2.3-36 and trixie at 2.3-43, both below the affected range."
  - q: "What should I do?"
    a: "Check your installed anacron version and update to a fixed package. Debian's fix is 2.3-53.1, which reverts the script checking feature."
  - q: "Is there evidence it was exploited?"
    a: "The disclosure does not report any. The researchers say the payload it was built to accept is unknown."
---

Google security researchers have disclosed a **backdoor in anacron**, the Linux tool that runs scheduled jobs on machines that are not always switched on. Found during an audit of Debian packages, it affects versions **2.3-46 through 2.3-53** and can run a specific 4KB payload as **root**[[1]](https://www.openwall.com/lists/oss-security/2026/12/24/12).

## How it was hidden

The code arrived in a change presented as a fix that added hash checking for anacron files. A hash was concealed inside one of the new error messages. If a file in /tmp with an anacron-style name matched it, anacron ran the contents as root, and other changes kept the hidden job out of log messages[[1]](https://www.openwall.com/lists/oss-security/2026/12/24/12).

The researchers say the commit's author had also reported the bug it claimed to fix. Only one payload matches the hidden hash, and they do not know what it is, though they think it is likely a stager that runs more code. They confirmed the mechanism by swapping in their own hash[[1]](https://www.openwall.com/lists/oss-security/2026/12/24/12).

## Who is affected

Debian's tracker lists **bookworm** at 2.3-36 and **trixie** at 2.3-43, below the affected range. The testing release, **forky**, is listed at 2.3-53, and unstable at 2.3-53.1[[3]](https://security-tracker.debian.org/tracker/source-package/anacron).

On Ubuntu, a bug covers the **Stonking** and **Tenacious** releases, while Resolute is marked as not affected. At the time of writing, a fix was committed for Tenacious and still in progress for Stonking[[4]](https://bugs.launchpad.net/ubuntu/+source/anacron/+bug/2194102).

## The fix

Debian's Security Team uploaded **2.3-53.1** on 24 December, reverting the change that added script checking[[2]](https://tracker.debian.org/media/packages/a/anacron/changelog-2.3-53.1). Google says it reported the finding to Debian on 23 December[[1]](https://www.openwall.com/lists/oss-security/2026/12/24/12).

Anyone running an affected version should update and treat the host's history with care. The disclosure includes the payload hash and a description of the trigger that administrators can use when investigating[[1]](https://www.openwall.com/lists/oss-security/2026/12/24/12).
