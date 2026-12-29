---
title: "Moore Threads unveils S6000 AI chip, 100,000-GPU cluster design and 96GB S180 graphics card"
seo_title: "Moore Threads unveils S6000 AI chip and 96GB S180"
summary: "Chinese GPU maker Moore Threads has unveiled a new range of AI and graphics chips, including a consumer card with 96GB of memory for gaming and local AI. The company says the new products have not yet generated sales revenue."
date: 2026-12-30T09:51:27+11:00
category: Tech
tags: ["Moore Threads", "AI Chips", "GPUs", "Semiconductors", "Local AI", "Nvidia", "China"]
sources:
  - title: "Voluntary disclosure announcement on new product releases (Moore Threads, cninfo)"
    url: https://static.cninfo.com.cn/finalpage/2026-12-29/1225752532.PDF
  - title: "MDC 2026 held in Beijing as Moore Threads launches more than 10 new products and solutions (Economic Information Daily)"
    url: http://www.jjckb.cn/20261229/84c88cb7b0da4a4aa091f7db34e1ae8d/c.html
  - title: "Moore Threads S180 graphics card touts RTX 5080-class performance with 96GB of VRAM (Tom's Hardware)"
    url: https://www.tomshardware.com/pc-components/gpus/moore-threads-s180-graphics-card-touts-rtx-5080-class-performance-with-96gb-of-vram-new-high-end-chinese-gpu-promises-to-do-it-all-for-gaming-and-local-ai
  - title: "Moore Threads Unveils S6000, Eyes 100K-GPU Clusters as CEO Highlights 7× U.S.-China AI Compute Gap (TrendForce)"
    url: https://www.trendforce.com/news/2026/12/29/news-moore-threads-unveils-s6000-eyes-100k-gpu-clusters-as-ceo-highlights-7x-u-s-china-ai-compute-gap
faq:
  - q: "What did Moore Threads announce at MDC 2026?"
    a: "On 29 December 2026, Moore Threads unveiled the MTT S6000 AI training and inference GPU, the MTT T1000 inference GPU, the MTT S180 and MTT X500 graphics cards, and systems that connect these chips into larger clusters."
  - q: "How much memory does the Moore Threads S180 have?"
    a: "The MTT S180 has 96GB of graphics memory. The professional MTT X500 has 192GB, according to Tom's Hardware."
  - q: "When can customers buy the new Moore Threads GPUs?"
    a: "Moore Threads did not discuss pricing or availability in the S180 presentation reviewed by Tom's Hardware. In a disclosure dated 29 December, the company said it was still discussing technical requirements and orders with some key customers and had not generated sales revenue from the new products."
  - q: "How large are the new AI clusters designed to be?"
    a: "The KUAE cluster design is intended to scale to 100,000 GPUs and deliver up to 240 EFLOPS of AI computing power. Moore Threads says the design still needs commercial validation."
---

Chinese chipmaker **Moore Threads** has unveiled a new generation of graphics processors for AI data centres and personal computers, led by its flagship **MTT S6000**. The company presented the range on 29 December at its MUSA Developer Conference in Beijing, alongside a design for AI computing clusters of **100,000 GPUs**[[1]](https://static.cninfo.com.cn/finalpage/2026-12-29/1225752532.PDF)[[2]](http://www.jjckb.cn/20261229/84c88cb7b0da4a4aa091f7db34e1ae8d/c.html).

The lineup also includes the data centre **MTT T1000** inference chip, the **MTT S180** for personal computing, content creation and entertainment, and the **MTT X500** professional card. All are built on Moore Threads' own MUSA architecture[[1]](https://static.cninfo.com.cn/finalpage/2026-12-29/1225752532.PDF).

## AI chips for training large models

The S6000 succeeds the S5000 and is aimed at training and running large AI models in the cloud[[1]](https://static.cninfo.com.cn/finalpage/2026-12-29/1225752532.PDF). Moore Threads says it delivers **three times** the AI computing power of the S5000 and supports numerical formats from FP4 to FP64, according to Economic Information Daily[[2]](http://www.jjckb.cn/20261229/84c88cb7b0da4a4aa091f7db34e1ae8d/c.html).

The SGX6000H server combines 16 of the new chips. The company says the server offers five times the training performance of its previous SGX5000 server in an equivalent configuration. The liquid-cooled MTT C256 connects 256 GPUs and serves as a building block for the planned 100,000-GPU KUAE cluster. Moore Threads says that cluster could deliver up to **240 EFLOPS** of AI computing power and support training models with parameters on the scale of 10 trillion[[2]](http://www.jjckb.cn/20261229/84c88cb7b0da4a4aa091f7db34e1ae8d/c.html)[[4]](https://www.trendforce.com/news/2026/12/29/news-moore-threads-unveils-s6000-eyes-100k-gpu-clusters-as-ceo-highlights-7x-u-s-china-ai-compute-gap).

For inference, the T1000 targets large language models, computer vision and video generation[[1]](https://static.cninfo.com.cn/finalpage/2026-12-29/1225752532.PDF). A system called the MTT C32 combines 32 T1000 cards, with 6TB of unified addressable graphics memory[[2]](http://www.jjckb.cn/20261229/84c88cb7b0da4a4aa091f7db34e1ae8d/c.html).

## A 96GB card for local AI and gaming

The S180 has **96GB** of graphics memory across a 768-bit bus, with 920GB/s of memory bandwidth. Tom's Hardware reported that Moore Threads is pitching its theoretical performance against Nvidia's GeForce RTX 5080, which has 16GB of memory. The professional X500 carries 192GB[[3]](https://www.tomshardware.com/pc-components/gpus/moore-threads-s180-graphics-card-touts-rtx-5080-class-performance-with-96gb-of-vram-new-high-end-chinese-gpu-promises-to-do-it-all-for-gaming-and-local-ai).

Moore Threads also released **MUSA 6**, the latest version of its software platform. It says the MUSA ecosystem has more than one million developers and that MUSA 6 is fully compatible with the top 500 open source projects built for Nvidia's CUDA platform[[2]](http://www.jjckb.cn/20261229/84c88cb7b0da4a4aa091f7db34e1ae8d/c.html).

## Performance claims and sales outlook

Moore Threads claims the S180 can deliver up to 2.5 times the prefill throughput and 2.9 times the decoding throughput of an RTX 5080 when running DeepSeek V4 Flash under llama.cpp. Tom's Hardware noted that the difference was likely largely due to memory capacity, because the Nvidia card would need to use system memory to hold the model. The publication said independent benchmarks would be needed[[3]](https://www.tomshardware.com/pc-components/gpus/moore-threads-s180-graphics-card-touts-rtx-5080-class-performance-with-96gb-of-vram-new-high-end-chinese-gpu-promises-to-do-it-all-for-gaming-and-local-ai).

The company did not discuss pricing or availability during the presentation Tom's Hardware reviewed[[3]](https://www.tomshardware.com/pc-components/gpus/moore-threads-s180-graphics-card-touts-rtx-5080-class-performance-with-96gb-of-vram-new-high-end-chinese-gpu-promises-to-do-it-all-for-gaming-and-local-ai). In a stock exchange disclosure dated 29 December, ahead of the launch, Moore Threads said it was discussing technical requirements and potential orders with some key customers. It said the products had not generated sales revenue and that the 100,000-GPU cluster design still needed commercial validation[[1]](https://static.cninfo.com.cn/finalpage/2026-12-29/1225752532.PDF).

## A push for domestic supply chains

Moore Threads also announced the **Lushan** project, which aims to use a fully domestic Chinese supply chain spanning chip design, wafer fabrication, packaging and testing, accelerator cards, servers and computing clusters[[2]](http://www.jjckb.cn/20261229/84c88cb7b0da4a4aa091f7db34e1ae8d/c.html). Founder and chief executive Zhang Jianzhong showed the project's first wafer at the conference, TrendForce reported[[4]](https://www.trendforce.com/news/2026/12/29/news-moore-threads-unveils-s6000-eyes-100k-gpu-clusters-as-ceo-highlights-7x-u-s-china-ai-compute-gap).

## Why it matters

The launch extends Moore Threads' competition with Nvidia from data centre training to local AI, where graphics memory limits which models a single card can run[[2]](http://www.jjckb.cn/20261229/84c88cb7b0da4a4aa091f7db34e1ae8d/c.html)[[3]](https://www.tomshardware.com/pc-components/gpus/moore-threads-s180-graphics-card-touts-rtx-5080-class-performance-with-96gb-of-vram-new-high-end-chinese-gpu-promises-to-do-it-all-for-gaming-and-local-ai). TrendForce noted that Chinese AI chipmakers are increasingly competing on larger connected systems because access to advanced manufacturing and high-bandwidth memory is constrained. Whether Moore Threads' new products gain traction will depend on customer orders and on performance outside the company's own tests[[1]](https://static.cninfo.com.cn/finalpage/2026-12-29/1225752532.PDF)[[3]](https://www.tomshardware.com/pc-components/gpus/moore-threads-s180-graphics-card-touts-rtx-5080-class-performance-with-96gb-of-vram-new-high-end-chinese-gpu-promises-to-do-it-all-for-gaming-and-local-ai)[[4]](https://www.trendforce.com/news/2026/12/29/news-moore-threads-unveils-s6000-eyes-100k-gpu-clusters-as-ceo-highlights-7x-u-s-china-ai-compute-gap).
