---
title: "llama.cpp v1.3.0 adds a disk-backed MoE expert cache and persistent prompt caches"
seo_title: "llama.cpp v1.3.0: MoE host cache, disk prompts"
seo_description: "llama.cpp v1.3.0 adds a host RAM tier for MoE experts, cache warmup, --moe-cache-fit, and a disk prompt cache in llama-server."
summary: "The ggml-org project published llama.cpp v1.3.0 at 01:33 AEDT on 1 January 2027. The release adds a host RAM tier for mixture-of-experts weights that do not fit in memory, fills the MoE cache at startup, picks cache sizes automatically, and lets llama-server keep prompt caches on disk across restarts."
date: 2027-01-01T16:55:00+11:00
category: SI
tags: ["llama.cpp", "ggml", "MoE", "Local AI", "Inference", "Open Source"]
sources:
  - title: "llama.cpp v1.3.0 release notes (ggml-org on GitHub)"
    url: https://github.com/ggml-org/llama.cpp/releases/tag/v1.3.0
  - title: "llama_moe_cache: add disk-backed host cache (llama.cpp pull request 33248)"
    url: https://github.com/ggml-org/llama.cpp/pull/33248
  - title: "MoE cache documentation at tag v1.3.0 (llama.cpp)"
    url: https://github.com/ggml-org/llama.cpp/blob/v1.3.0/docs/moe-cache.md
  - title: "llama-server README at tag v1.3.0 (llama.cpp)"
    url: https://github.com/ggml-org/llama.cpp/blob/v1.3.0/tools/server/README.md
  - title: "server: implement disk cache (llama.cpp pull request 32303)"
    url: https://github.com/ggml-org/llama.cpp/pull/32303
  - title: "moe-cache: Add MoE Cache Warmup (llama.cpp pull request 35301)"
    url: https://github.com/ggml-org/llama.cpp/pull/35301
  - title: "common: add --moe-cache-fit to pick the MoE cache arguments (llama.cpp pull request 34318)"
    url: https://github.com/ggml-org/llama.cpp/pull/34318
  - title: "server: create the disk prompt cache files with mode 0600 (llama.cpp pull request 35700)"
    url: https://github.com/ggml-org/llama.cpp/pull/35700
faq:
  - q: "When was llama.cpp v1.3.0 released?"
    a: "The ggml-org project published the v1.3.0 GitHub release at 14:33 UTC on 31 December 2026, which is 01:33 AEDT on 1 January 2027. The tagged nightly build named in the release notes is b13865."
  - q: "What is the disk-backed MoE host cache in llama.cpp v1.3.0?"
    a: "It is a host RAM tier, set with --moe-cache-host-mib, that sits between the GPU MoE cache and the model files. The v1.3.0 documentation describes it as an LRU tier in pinned host memory for models whose experts do not fit in RAM. A GPU cache miss that the tier holds is uploaded from RAM without reading the model files again. A miss of both is read from the mmap'd experts into the tier, then uploaded."
  - q: "What does --moe-cache-fit do?"
    a: "It picks MoE cache arguments that you have not set, from free memory and the CPUs, when the model is loaded. An argument you give is kept. The v1.3.0 documentation says the host tier is chosen only for unlocked mmap on GPUs with their own memory, not on integrated GPUs or Apple Silicon, and only when the host weights and buffers leave less than 4 GiB free."
  - q: "Can llama-server keep prompt caches after a restart?"
    a: "Yes, if you enable the experimental disk prompt cache with --cache-disk PATH. Prompts dropped from the RAM cache are saved in that directory and can be loaded again after a restart. The RAM cache must be enabled, and the directory must already exist. The default minimum prompt length is 1024 tokens."
  - q: "Which models does llama.cpp v1.3.0 add?"
    a: "The release notes list Microsoft Aion Instruct and Relic-Y2K-20B-Chat, Quark hybrid models, Mistral NemoChonk Nano and Flash, native DFly2 drafting for HY4 Flash, GLM-5.4 text inference, Microsoft BitNet b1.58 2B4T, MiniCPM-o 5.5 text and vision, Muse Glimmer 1.5 vision and video, and Granite Docling V2."
---

**ggml-org** published **llama.cpp v1.3.0** at 14:33 UTC on 31 December 2026, which is 01:33 AEDT on 1 January 2027[[1]](https://github.com/ggml-org/llama.cpp/releases/tag/v1.3.0). The release notes say the version expands mixture-of-experts caching with a disk-backed host tier, warmup and automatic fitting, and adds persistent server prompt caching, alongside new model support and an update of ggml to v1.4.0[[1]](https://github.com/ggml-org/llama.cpp/releases/tag/v1.3.0).

The MoE cache documentation tagged with v1.3.0 is more specific about the new host tier. When experts stay in host memory, the existing device cache keeps the most used ones in GPU memory for small batches. `--moe-cache-host-mib` adds an LRU tier in pinned host memory between that cache and the model files, for models that do not fit in RAM[[3]](https://github.com/ggml-org/llama.cpp/blob/v1.3.0/docs/moe-cache.md).

## A host RAM tier for experts that live on disk

Pull request **33248**, merged at 14:36 UTC on 28 December 2026, describes the change as a host RAM tier for MoE routed experts between the model files and the device cache: `GGUF -> host tier -> device cache`. It is meant for models whose experts do not fit in RAM. The size is set with `--moe-cache-host-mib`, or picked by `--moe-cache-fit`[[2]](https://github.com/ggml-org/llama.cpp/pull/33248).

The tagged documentation says a miss of the device cache that the tier holds is uploaded from the tier without a read of the model files. A miss of both is read from the mmap'd experts into a slot of the tier, then uploaded from there. The tier is allocated in chunks of up to 512 MiB, falls back to pageable memory when pinning fails, and is cut to the chunks that could be allocated. Layers whose experts are already in pinned memory, or that all fit in the device cache, do not use the tier[[3]](https://github.com/ggml-org/llama.cpp/blob/v1.3.0/docs/moe-cache.md).

When the unpinned mmap'd host experts are more than 1.2 times the available memory, the MoE cache already reads them with direct I/O rather than through mmap page faults. With the host tier, that direct I/O path is used when the experts do not fit in the RAM that the tier leaves[[3]](https://github.com/ggml-org/llama.cpp/blob/v1.3.0/docs/moe-cache.md). Large batches used for prompt processing also use the tier: an expert the tier already has is uploaded from it, and an expert read from the model files takes an unused slot, or else the slot of an expert the device cache also holds[[3]](https://github.com/ggml-org/llama.cpp/blob/v1.3.0/docs/moe-cache.md).

The pull request reports greedy decode measurements on an RTX PRO 6000 Blackwell with 96 GB of GPU memory, a Ryzen 9 9700X, 121 GB of RAM and NVMe storage, using Qwen3.5-35B-A3B Q8_0 with `-cmoe --moe-cache-mib 4096` and `LLAMA_MOE_CACHE_DIRECT_IO=1`. Median decode over 256 tokens was 5.37 tokens a second with the host tier off, 11.27 with an 8 GiB tier and 20.06 with a 16 GiB tier. Those figures are from the pull request author, on that machine[[2]](https://github.com/ggml-org/llama.cpp/pull/33248).

## Warmup and automatic fitting

v1.3.0 also fills the MoE cache when the context is created. The tagged documentation lists `LLAMA_MOE_CACHE_WARMUP` as on by default. Setting it to `0` stops the cache being filled with whole layers, front to back, at context creation[[3]](https://github.com/ggml-org/llama.cpp/blob/v1.3.0/docs/moe-cache.md). Pull request **35301** says the warmup is meant to stop the first requests from processing a prompt against an empty cache[[6]](https://github.com/ggml-org/llama.cpp/pull/35301).

`--moe-cache-fit` picks the MoE cache arguments that are not given, from free memory and the CPUs, when the model is loaded. An argument you give is kept, and the choices are logged with a command line that gives the same result[[3]](https://github.com/ggml-org/llama.cpp/blob/v1.3.0/docs/moe-cache.md). Pull request **34318**, which added the switch, says a plain `-cmoe --moe-cache-mib N` decoded 1.8 to 3.1 times slower than tuned arguments on the same machine in the author's tests[[7]](https://github.com/ggml-org/llama.cpp/pull/34318).

In the v1.3.0 documentation, fit picks a host tier only for unlocked mmap, including `-lm auto` when it uses mmap, on GPUs with their own memory. It does not pick a tier on integrated GPUs or Apple Silicon. It also requires that the host weights and buffers leave less than 4 GiB free. The tier then gets the RAM left after the other host weights, host buffers, a 4 GiB reserve and, in `llama-server` and `llama-cli`, the prompt cache limit (`--cache-ram`, 8 GiB by default)[[3]](https://github.com/ggml-org/llama.cpp/blob/v1.3.0/docs/moe-cache.md). `--moe-cache-cpu-share` is not picked and stays 0 unless you give it[[3]](https://github.com/ggml-org/llama.cpp/blob/v1.3.0/docs/moe-cache.md).

## Prompt caches saved to disk

`llama-server` can now keep prompts that no longer fit in the RAM cache. The v1.3.0 server README marks `--cache-disk PATH` as experimental: prompts dropped from the RAM cache are saved in that directory and loaded back when needed, including after a restart. The directory must exist, and the RAM cache (`--cache-ram`) must be enabled[[4]](https://github.com/ggml-org/llama.cpp/blob/v1.3.0/tools/server/README.md).

A prompt is saved when the RAM cache drops it, and when the server shuts down or goes to sleep, idle slots included. A server that is killed loses the prompts that were only in RAM. `--cache-disk-min-tokens` defaults to 1024, because shorter prompts can be faster to process again than to load. `--cache-disk-max-size` caps the directory in MiB and removes the least recently used files first. There is no size limit by default[[4]](https://github.com/ggml-org/llama.cpp/blob/v1.3.0/tools/server/README.md).

The files hold the prompt tokens as they are. On Linux and macOS, only the user who runs the server can read a new file. Pull request **35700** set that mode to `0600` on POSIX[[8]](https://github.com/ggml-org/llama.cpp/pull/35700). Pull request **32303**, which added the disk cache, says the feature targets SSDs and that reads and writes currently block other requests[[5]](https://github.com/ggml-org/llama.cpp/pull/32303).

## New model support

The release notes list new model support for Microsoft Aion Instruct and Relic-Y2K-20B-Chat through the Aion architecture, Quark hybrid models with local sliding-window or short-convolution layers and global attention, and Mistral NemoChonk Nano and Flash with vision, DSA, built-in MTP and recurrent rollback[[1]](https://github.com/ggml-org/llama.cpp/releases/tag/v1.3.0).

They also list native DFly2 drafting for HY4 Flash, GLM-5.4 text inference with two-pass attention state and learned gates, Microsoft BitNet b1.58 2B4T activation and conversion support, MiniCPM-o 5.5 text and vision, Muse Glimmer 1.5 vision and video, and Granite Docling V2[[1]](https://github.com/ggml-org/llama.cpp/releases/tag/v1.3.0).

## Other changes in the release

The same notes record opt-in BF16 activations, mapped-file sparse KV offload with `--kv-offload-dir`, shared prompt prefixes across busy slots, and pausing a request when the unified KV cache is full. `llama serve` now uses service mode. The release also replaces `std::regex` with a dedicated BPE pre-tokenizer engine, and the tagged nightly build is b13865[[1]](https://github.com/ggml-org/llama.cpp/releases/tag/v1.3.0).

## Why it matters

Local MoE serving often fails first on memory, not on arithmetic. A host tier between the GPU cache and the model files gives llama.cpp a place to keep recently used experts when the full set cannot sit in RAM, and `--moe-cache-fit` is meant to choose those sizes without a hand-tuned command line[[2]](https://github.com/ggml-org/llama.cpp/pull/33248)[[3]](https://github.com/ggml-org/llama.cpp/blob/v1.3.0/docs/moe-cache.md). Separately, a disk prompt cache lets `llama-server` reuse long prompts after a restart, which matters for local chat and agent sessions that would otherwise pay for prefill again[[4]](https://github.com/ggml-org/llama.cpp/blob/v1.3.0/tools/server/README.md). The published speed figures come from the contributors' own machines, and the disk prompt cache is still marked experimental[[2]](https://github.com/ggml-org/llama.cpp/pull/33248)[[4]](https://github.com/ggml-org/llama.cpp/blob/v1.3.0/tools/server/README.md).
