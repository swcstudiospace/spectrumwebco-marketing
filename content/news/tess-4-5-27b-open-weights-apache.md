---
title: "Continuity Research releases Tess-4.5-27B as Apache open weights"
summary: "Continuity Research has published Tess-4.5-27B, a fine-tune of Qwen3.8-27B it calls 27 billion parameters, with weights labelled Apache 2.0 and a 262,144-token context. On its own BenchLocal run the score matches the base model, and it says the run used about 25% fewer tokens. The licence file in the repository still carries Alibaba Cloud's copyright line."
date: 2026-10-21T16:05:00+11:00
category: SI
tags: ["Tess", "Open weights", "Apache 2.0", "Qwen", "Coding"]
sources:
  - title: "Tess-4.5-27B model card (migtissera on Hugging Face)"
    url: https://huggingface.co/migtissera/Tess-4.5-27B
  - title: "Tess-4.5 (Continuity Research)"
    url: https://continuityresearch.ai/tess-4-5
  - title: "Tess-4.5-27B-GGUF (migtissera on Hugging Face)"
    url: https://huggingface.co/migtissera/Tess-4.5-27B-GGUF
  - title: "Hugging Face API record for migtissera/Tess-4.5-27B"
    url: https://huggingface.co/api/models/migtissera/Tess-4.5-27B
  - title: "config.json for Tess-4.5-27B (Hugging Face)"
    url: https://huggingface.co/migtissera/Tess-4.5-27B/blob/main/config.json
  - title: "LICENSE for Tess-4.5-27B (Hugging Face)"
    url: https://huggingface.co/migtissera/Tess-4.5-27B/blob/main/LICENSE
  - title: "config.json for Qwen3.8-27B (Hugging Face)"
    url: https://huggingface.co/Qwen/Qwen3.8-27B/blob/main/config.json
  - title: "LICENSE for Qwen3.8-27B (Hugging Face)"
    url: https://huggingface.co/Qwen/Qwen3.8-27B/blob/main/LICENSE
  - title: "Hugging Face API record for Qwen/Qwen3.8-27B"
    url: https://huggingface.co/api/models/Qwen/Qwen3.8-27B
  - title: "Hugging Face API record for migtissera/Tess-4.5-27B-GGUF"
    url: https://huggingface.co/api/models/migtissera/Tess-4.5-27B-GGUF
  - title: "Commit history for Tess-4.5-27B (Hugging Face)"
    url: https://huggingface.co/migtissera/Tess-4.5-27B/commits/main
  - title: "Migel Tissera (Hugging Face profile)"
    url: https://huggingface.co/migtissera
  - title: "Continuity Research"
    url: https://continuityresearch.ai/
  - title: "Hugging Face dataset listing for migtissera, search Tess"
    url: "https://huggingface.co/api/datasets?author=migtissera&search=Tess"
faq:
  - q: "What is Tess-4.5-27B?"
    a: "It is an open-weight fine-tune of Qwen3.8-27B published by Continuity Research under the Hugging Face user migtissera. The model card calls it a 27-billion-parameter dense model for engineering and terminal work, with a 262,144-token context inherited from the base. Hugging Face's safetensors count is 27,781,427,952 parameters, the same count as Qwen3.8-27B, and the model page rounds that to 28B. The commit history shows a single commit, titled Tess-4.5 release, and the API lists both the BF16 and GGUF repositories as created on 18 October 2026."
  - q: "Can I use Tess-4.5-27B commercially?"
    a: "The model card metadata says license: apache-2.0, and the card says the weights are available under the Apache 2.0 licence. The LICENSE file in the repository is the Apache 2.0 text, and its appendix copyright line reads Copyright 2026 Alibaba Cloud, the same line on Qwen3.8-27B's LICENSE. The file does not add a Continuity Research copyright notice. Read the file you download before you ship."
  - q: "Will Tess-4.5-27B run on one GPU?"
    a: "The card says it runs on a single GPU or a laptop. The GGUF page is more specific: Q4_K_M is 16.5 GB and is described as the default for one 24 GB GPU or a Mac with 32 GB or more. The BF16 repository stores 55.6 GB. The published speed figures use Q4_K_M, at a 131,072-token context on an RTX 4090 and a 16,384-token context on an M4 Max. The llama.cpp example on the card sets the context to 65,536 tokens."
  - q: "Are the benchmark scores independent?"
    a: "They are Continuity Research's own BenchLocal run, one run per model, with thinking on, a 16K thinking budget, temperature 1.0, top_p 0.95 and top_k 20. On that table Tess-4.5 and Qwen3.8-27B both score 133 of 150 at best of three and 128 on the first try. The footnote says a difference of one or two scenarios should be read as a tie, and that community runs of the base model with a 64K thinking budget report 129 to 137 on the first try. The card cites no third-party leaderboard result."
  - q: "Who published Tess-4.5?"
    a: "The suggested citation names Migel Tissera. The card header says Continuity Research and links continuityresearch.ai. That site states a thesis about intelligence that persists across sessions and does not name people or a registered company. The Hugging Face profile for migtissera says he has a PhD in deep learning from 2013 to 2016, founded Drost, and works in cybersecurity. The profile does not mention Continuity Research."
  - q: "Is the training data public?"
    a: "The Continuity Research page says Tess-4.5 learned from 127 engineering sessions, cut into 64K-token windows, and that the counts are over released training data: 30,106 assistant steps, 30,748 tool calls and 39.8 million tokens. It also says the reasoning for each step was reconstructed afterwards by open models, which it does not name. The page does not link a dataset. A Hugging Face search of migtissera's datasets for Tess returned Tess-Coder-v1.0 and Tess-v1.5, from 2023 and 2024, and no Tess-4.5 set. The model card itself does not include these training counts."
---
Continuity Research has published Tess-4.5-27B as open weights it labels with the Apache 2.0 licence[[1]](https://huggingface.co/migtissera/Tess-4.5-27B). The card calls it a 27-billion-parameter model for engineering work, a fine-tune of Qwen3.8-27B, and says it runs on a single GPU or a laptop[[1]](https://huggingface.co/migtissera/Tess-4.5-27B). Hugging Face's API lists the BF16 repository as created at 18:32 UTC on 18 October 2026 and last modified at 23:29 UTC the same day[[4]](https://huggingface.co/api/models/migtissera/Tess-4.5-27B). The commit history shows one commit, titled "Tess-4.5 release"[[11]](https://huggingface.co/migtissera/Tess-4.5-27B/commits/main). The GGUF repository carries the same created time and a last-modified time of 23:29 UTC[[10]](https://huggingface.co/api/models/migtissera/Tess-4.5-27B-GGUF).

## What the card says the model is

The card describes a dense model: Qwen3.8-27B, hybrid Gated DeltaNet and attention, vision-language, with a 262,144-token context inherited from the base[[1]](https://huggingface.co/migtissera/Tess-4.5-27B). The published `config.json` sets the architecture to `Qwen3_5ForConditionalGeneration`. `max_position_embeddings` is 262,144. The text stack has 64 layers and a hidden size of 5,120, and the layer list alternates runs of `linear_attention` with `full_attention`. `mtp_num_hidden_layers` is 1[[5]](https://huggingface.co/migtissera/Tess-4.5-27B/blob/main/config.json). Qwen3.8-27B's config has the same architecture, the same context length, the same layer pattern and the same MTP setting[[7]](https://huggingface.co/Qwen/Qwen3.8-27B/blob/main/config.json).

Hugging Face's safetensors metadata counts 27,781,427,952 parameters in BF16, and the repository stores 55.6 GB[[4]](https://huggingface.co/api/models/migtissera/Tess-4.5-27B). The model page rounds the size to 28B. Qwen3.8-27B's API record lists the same parameter count, and its card metadata is also `apache-2.0`[[9]](https://huggingface.co/api/models/Qwen/Qwen3.8-27B). The card gives no separate active-parameter figure. For a dense model that count is the whole network.

The config includes a vision encoder, and the pipeline tag is `image-text-to-text`. The repository also contains `video_preprocessor_config.json`, and the config sets a video token id[[5]](https://huggingface.co/migtissera/Tess-4.5-27B/blob/main/config.json)[[4]](https://huggingface.co/api/models/migtissera/Tess-4.5-27B). The card's availability table says vision is inherited from Qwen3.8-27B. It does not describe video, and it publishes no vision score[[1]](https://huggingface.co/migtissera/Tess-4.5-27B).

Thinking is on by default. The card lists `reasoning_effort` values of `xhigh`, `medium` and `low`, and it says to keep `preserve_thinking` on for multi-turn agent loops. The sampling line is temperature 1.0, top_p 0.95, top_k 20 and min_p 0.0. The stated limitation is narrow: Tess-4.5 is built for software engineering and agentic work in English, and general chat and creative writing come from the base model and were not a focus[[1]](https://huggingface.co/migtissera/Tess-4.5-27B).

## The Apache file

The card metadata says `license: apache-2.0`, and the availability section says the weights are available now under the Apache 2.0 licence[[1]](https://huggingface.co/migtissera/Tess-4.5-27B)[[4]](https://huggingface.co/api/models/migtissera/Tess-4.5-27B). The GGUF repository's metadata says the same[[10]](https://huggingface.co/api/models/migtissera/Tess-4.5-27B-GGUF). The LICENSE file in the BF16 repository is the Apache 2.0 text. The copyright line in its appendix is "Copyright 2026 Alibaba Cloud"[[6]](https://huggingface.co/migtissera/Tess-4.5-27B/blob/main/LICENSE). Qwen3.8-27B's LICENSE ends with that same line[[8]](https://huggingface.co/Qwen/Qwen3.8-27B/blob/main/LICENSE). The Tess file does not add a Continuity Research or Migel Tissera copyright notice.

## Scores the card reports

On BenchLocal, which the card calls the community's quality suite for local models, Tess-4.5 passes 133 of 150 scenarios within three tries and 128 on the first try. The card says that is exactly Qwen3.8-27B on both counts[[1]](https://huggingface.co/migtissera/Tess-4.5-27B). The same table is on the Continuity Research page[[2]](https://continuityresearch.ai/tess-4-5).

| BenchLocal pack, best of three | Tess-4.5-27B | Qwen3.8-27B |
| --- | --- | --- |
| ToolCall-15 | 13 | 13 |
| InstructFollow-15 | 15 | 15 |
| StructOutput-15 | 14 | 14 |
| DataExtract-15 | 14 | 14 |
| ReasonMath-15 | 15 | 15 |
| BugFind-15 | 15 | 15 |
| HermesAgent-20 | 16 | 17 |
| CLI-40 | 31 | 30 |
| Total, best of three | 133 / 150 | 133 / 150 |
| Total, first try | 128 / 150 | 128 / 150 |

The card says Tess-4.5 leads on CLI-40 and is perfect on instruction following, math reasoning and bug finding[[1]](https://huggingface.co/migtissera/Tess-4.5-27B). In the table, CLI-40 is 31 against 30, and HermesAgent-20 is 16 against 17. InstructFollow-15, ReasonMath-15 and BugFind-15 are 15 for both models. Footnote 1 says best of three is BenchLocal's Pass@3, first try is Pass@1, and the run was one pass per model on the same harness: thinking on, reasoning effort xhigh, temperature 1.0, top_p 0.95, top_k 20, and a 16K thinking budget. It also says that at temperature 1.0 a single run moves by about two scenarios per pack, so a per-pack difference of one or two should be read as a tie. The same footnote says community runs of Qwen3.8-27B with a 64K thinking budget report 129 to 137 on the first try[[1]](https://huggingface.co/migtissera/Tess-4.5-27B). Those community figures sit above the 128 the card records for both models at the 16K budget. The card cites no third-party result for Tess-4.5.

The token table is from the same run. On each scenario's first attempt, the footnote counts 262,047 completion tokens for Tess-4.5 and 349,009 for Qwen3.8-27B, reasoning included, which the card rounds to 25% fewer. Counting retries, it says Tess-4.5 used 20% fewer: 318,532 against 399,130. The rounded rows are CLI-40 at 149K against 219K (32% fewer), DataExtract-15 at 14K against 25K (43% fewer) and BugFind-15 at 28K against 35K (21% fewer)[[1]](https://huggingface.co/migtissera/Tess-4.5-27B).

The card also says that across 182 scored responses to requests that declared no tools, Tess-4.5 never called a tool it was not given[[1]](https://huggingface.co/migtissera/Tess-4.5-27B). The Continuity Research page adds a comparison the model card does not: a development run, an earlier checkpoint trained without tool definitions or a working-directory prompt, did that 42 times[[2]](https://continuityresearch.ai/tess-4-5).

## Speed, and the shorter serve window

The card says a multi-token-prediction draft head doubles code generation on one RTX 4090, from 49 tokens a second to 96, and takes code on a MacBook Pro from 24 to 38[[1]](https://huggingface.co/migtissera/Tess-4.5-27B). The table underneath is more precise. Q4_K_M, upstream llama.cpp, one request at a time, thinking on:

| Machine | Without draft | With MTP draft, code | With MTP draft, shell |
| --- | --- | --- | --- |
| NVIDIA RTX 4090 | 48.9 tok/s | 96.1 tok/s | 85.5 tok/s |
| Apple M4 Max | 24.4 tok/s | 37.8 tok/s | 33.1 tok/s |

Footnote 4 says the 4090 figure used a 131K context, a q4_0 KV cache for the model and the draft, and flash attention. The M4 Max figure used a 16K context. The draft head in the test is the Q8_0 file. The same footnote says the gain depends on the task: on the 4090, prose went from 49 to 82 tokens a second[[1]](https://huggingface.co/migtissera/Tess-4.5-27B). The GGUF page repeats those rows[[3]](https://huggingface.co/migtissera/Tess-4.5-27B-GGUF).

The GGUF repository lists Q4_K_M at 16.5 GB, for one 24 GB GPU or a Mac with 32 GB or more; Q6_K at 22.1 GB; Q8_0 at 28.6 GB; an MTP draft at 3.2 GB in Q8_0 and 2.0 GB in Q4_K_M; and a vision projector, `mmproj-Tess-4.5-27B-F16.gguf`, at 0.9 GB[[3]](https://huggingface.co/migtissera/Tess-4.5-27B-GGUF). The GGUF metadata records a context length of 262,144[[10]](https://huggingface.co/api/models/migtissera/Tess-4.5-27B-GGUF). The llama.cpp command on the card loads Q4_K_M with `--spec-type draft-mtp` and sets `-c 65536`[[1]](https://huggingface.co/migtissera/Tess-4.5-27B). That is a 65,536-token serve window. The vLLM example enables MTP with three speculative tokens and does not set a context length in the command. The availability table names SGLang as a runtime for the BF16 weights. The card does not include an SGLang command[[1]](https://huggingface.co/migtissera/Tess-4.5-27B).

The opening sentence says a single GPU or a laptop. The speed footnote and the GGUF file table are where the hardware is actually specified, and both of those are quantised builds. The BF16 repository, at 55.6 GB, is a different download[[4]](https://huggingface.co/api/models/migtissera/Tess-4.5-27B).

## What the company page says about training

The training description is on continuityresearch.ai, not on the model card. The page says Tess-4.5 learned from 127 real engineering sessions: agent runtimes built, models trained and shipped, production systems debugged. It says every action comes with reasoning written in the first person and grounded in what was visible at that moment. Long sessions were cut into 64K-token windows, and each window after the first opens with a compacted record of what came before. Names, organisations and paths were randomised[[2]](https://continuityresearch.ai/tess-4-5).

The counts on that page are 30,106 agent steps, 30,748 tool calls across 34 tools, and 39.8 million training tokens. Footnote 5 splits the 127 sessions into 92 recorded since Tess-4 and the 35 that trained Tess-4. It says the reasoning for each step was reconstructed after the fact by open models and checked against what was visible at that step, and that 99.5% of the 30,106 assistant steps have reasoning. It says the counts are over the released training data[[2]](https://continuityresearch.ai/tess-4-5). The page does not name the open models, and it does not link a dataset. A Hugging Face listing of migtissera's datasets matching "Tess" returned two sets, Tess-Coder-v1.0 and Tess-v1.5, created in December 2023 and May 2024[[14]](https://huggingface.co/api/datasets?author=migtissera&search=Tess). No Tess-4.5 dataset was in that listing when this story was checked. The model card's notes stop at the benchmark, the token counts, the tool-call count and the speed test[[1]](https://huggingface.co/migtissera/Tess-4.5-27B).

## Who is publishing it

The suggested citation author is Migel Tissera, year 2026, pointing at the Hugging Face model page[[1]](https://huggingface.co/migtissera/Tess-4.5-27B). The card header says Continuity Research and links the Tess-4.5 page[[1]](https://huggingface.co/migtissera/Tess-4.5-27B)[[2]](https://continuityresearch.ai/tess-4-5). The Continuity Research homepage states a thesis, that intelligence should persist across models, machines and sessions, and it does not name a person, a team or a company registration[[13]](https://continuityresearch.ai/).

The weights sit under the Hugging Face user migtissera. That profile says: PhD in deep learning, 2013 to 2016; founder of Drost; works in cybersecurity now. It links drost.ai[[12]](https://huggingface.co/migtissera). The profile text does not mention Continuity Research, and the Continuity Research homepage does not mention Drost or Tissera[[13]](https://continuityresearch.ai/).

## Why it matters

For someone running coding agents locally, the offer is a dense 27B checkpoint with a 262K context, tool-call parsing, GGUF quants down to 16.5 GB, and a draft head the vendor's own speed table puts near 96 tokens a second of code on one RTX 4090. The quality claim on the card is a tie with the base model, on one BenchLocal run, at a 16K thinking budget, with fewer tokens in that same run. The footnote already tells you to treat a one-point pack gap as a tie, and it points at higher first-try scores for the base model when the thinking budget is 64K. Match the file to the VRAM you have, including cache, and rerun the harness you care about. The table is theirs.
