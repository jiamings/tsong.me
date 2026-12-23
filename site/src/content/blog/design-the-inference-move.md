---
title: Inference-Time Scaling for Generative Pre-Training
description: What does one more forward pass buy you? A poker hand and a diffusion sampler illustrate why the answer matters before training starts.
pubDate: 2026-05-31
tags: ["generative models", "inference-time scaling", "diffusion"]
---

Suppose I ask a language model to pick one of four poker hands at random.
It says *high house*.

Did the model learn the wrong probabilities? It could have learned the
distribution of each word perfectly and still given me an invalid hand
three times out of four.

This is a small example of why I like to design the sampler before choosing
a pre-training objective. I want to know what one forward pass can accomplish
and what a second pass would buy me.

## Where did “high house” come from?

The choices are *high card*, *two pair*, *full house*, and *straight flush*.
Each hand is equally likely. For simplicity, let each word be one token.

I'd like to generate both tokens in one forward pass. So I give the model two
prediction heads. The first learns the distribution of the first word and the
second learns the distribution of the second word. Both see the same prompt.

The first head gives *high* a probability of $1/4$. The second gives *house* a
probability of $1/4$. Both are exactly right. If I draw independently from the
two heads, I get *high house* with probability $1/16$.

<figure class="blog-figure">
  <table class="poker">
    <caption>Probability of each pair under independent sampling</caption>
    <thead>
      <tr><th scope="col">First word</th><th scope="col">card</th><th scope="col">pair</th><th scope="col">house</th><th scope="col">flush</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">high</th><td><strong><span class="math-inline">\mathbf{1/16}</span></strong></td><td><span class="math-inline">1/16</span></td><td><span class="math-inline">1/16</span></td><td><span class="math-inline">1/16</span></td></tr>
      <tr><th scope="row">two</th><td><span class="math-inline">1/16</span></td><td><strong><span class="math-inline">\mathbf{1/16}</span></strong></td><td><span class="math-inline">1/16</span></td><td><span class="math-inline">1/16</span></td></tr>
      <tr><th scope="row">full</th><td><span class="math-inline">1/16</span></td><td><span class="math-inline">1/16</span></td><td><strong><span class="math-inline">\mathbf{1/16}</span></strong></td><td><span class="math-inline">1/16</span></td></tr>
      <tr><th scope="row">straight</th><td><span class="math-inline">1/16</span></td><td><span class="math-inline">1/16</span></td><td><span class="math-inline">1/16</span></td><td><strong><span class="math-inline">\mathbf{1/16}</span></strong></td></tr>
    </tbody>
  </table>
  <figcaption>Only the four pairs in bold are on the list. Together they get 25% of the probability.</figcaption>
</figure>

With a second pass, I can do something simple. I train the model to
predict the second word **given the first**. At inference time, I'd draw
the first word and feed it back in. If I drew *high*, the probability of
*card* would go from $1/4$ to $1$.

I could also solve this in one pass by giving the model four outputs, one
per hand. Try that with a vocabulary of 50,000 tokens and a separate output
for every possible pair, and I'd need 2.5 billion outputs. Can we keep the
dependence between positions without enumerating every pair?

This distinction matters for [multi-token prediction](https://arxiv.org/abs/2404.19737).
Predicting several words at training time can be useful even if I only decode
one at a time. The failure above comes specifically from sampling the
predictions independently. [DeepSeek-V3](https://arxiv.org/abs/2412.19437),
for example, conditions each additional prediction on the preceding token.
At inference time, its extra modules can draft tokens for the main model
to verify.

## How far can one DDIM step take you?

When my coauthors and I introduced [DDIM](https://arxiv.org/abs/2010.02502),
we could vary the number of sampling steps without retraining the diffusion
model. That lets us ask the question in reverse. If I replace ten small
steps with one big step, what do I lose?

Imagine pausing a sample halfway along a curved trajectory. From that same
point, ask the model to take you a little farther along the curve. Then ask
it to take you all the way to the end.

In a rectified flow, a DDIM-style step uses the velocity at the start of the interval.

$$
x_s = x_t + (s-t)\,v(x_t,t)
$$

The sampler knows the target time $s$. The velocity network sees only the
current state $x_t$ and time $t$. Changing $s$ scales the vector you already
have. Every destination you can reach in one step lies on the same line.

Even a perfect estimate of the tangent leaves you with this problem. Take
several steps and you get to recompute the tangent as the path bends. Take
one step and you need the direction of the chord joining your starting point
to your destination. Which chord you want depends on where you plan to stop.

<figure class="flow-demo" id="flow-comparison">
  <div class="flow-plot">
    <div class="flow-key">
      <span>ODE path</span>
      <span>DDIM error <b data-error>0.400</b></span>
    </div>
    <svg viewBox="0 0 640 300" role="img" aria-label="A flow map jumps straight to the target on a curved trajectory. A single DDIM-style step follows the starting tangent and misses the target.">
      <path class="orbit" d="M70 250 Q320 250 570 50"/>
      <path class="gap" d="M570 50 V250"/>
      <path class="direct" d="M70 250 L570 50"/>
      <path class="local" d="M70 250 H570"/>
      <g class="evaluations"></g>
      <circle cx="70" cy="250" r="6"/>
      <text x="70" y="286">Start</text>
      <g class="target" transform="translate(570 50)">
        <circle r="8"/>
        <text x="10" y="-20">Flow map</text>
      </g>
      <g class="estimate" transform="translate(570 250)">
        <rect x="-6" y="-6" width="12" height="12" rx="2"/>
        <text x="-10" y="36">DDIM</text>
      </g>
    </svg>
    <div class="flow-tools" hidden>
      <button class="animate" type="button" aria-label="Play comparison">Play</button>
      <label>Target <span class="math-inline">s</span> <span data-time>1.00</span><input aria-label="Target time s" type="range" min="0.30" max="1" step="0.01" value="1" /></label>
      <div role="group" aria-label="DDIM steps">
        <span>DDIM steps</span>
        <button type="button" aria-pressed="true">1</button>
        <button type="button" aria-pressed="false">4</button>
        <button type="button" aria-pressed="false">10</button>
      </div>
    </div>
  </div>
  <figcaption>
    The dashed curve traces a simple example, <span class="math-inline">(s, 0.4s^2)</span>,
    starting at time zero. The ideal flow map lands on the curve in one jump.
    Each orange step uses the velocity at the start of that step.
    Try increasing the step count at <span class="math-inline">s=1</span> and watch the gap shrink.
  </figcaption>
</figure>

A [flow map](https://arxiv.org/abs/2406.07507) predicts the destination
directly, given the starting state and both times. Another way to write the
same update is to predict the average velocity over that interval, as in
[MeanFlow](https://arxiv.org/abs/2505.13447). Now the model can learn
different directions for the short and long jumps. We still have to teach it
which directions work. One approach is
[Inductive Moment Matching](https://lumalabs.ai/news/inductive-moment-matching).

## What should we pre-train for?

An extra forward pass does two different jobs here. In poker, it lets
the model extend a sequence using the word it just sampled. In DDIM, it
lets the model refine the same sample using a fresh estimate of the velocity.

This is why I find the usual split between autoregression and diffusion
unhelpful. A language model can **extend** a sequence by another block of
tokens and **refine** the tokens inside that block. [Block Diffusion](https://arxiv.org/abs/2503.09573)
does both. You can vary the block size and the number of refinement steps
separately.

Consider a simple experiment. Give a language model a fixed latency
budget to generate the next 64 tokens. How does quality change as we go from
many small blocks with little refinement to a few large blocks with several
rounds of revision? Now double the budget. Where does the model benefit most
from the extra time?

[Flow Map Language Models](https://arxiv.org/abs/2602.16813) make this
particularly interesting because they let us study large jumps in a
continuous representation of text.

There's a wrinkle in evaluating these models on held-out text.
[LangFlow](https://arxiv.org/abs/2604.11748), for example, derives an upper
bound on the negative log-likelihood. A change in the reported bound can
reflect a tighter estimate, a better model, or both. I'd want to know
which of those improved before comparing perplexities.

The question I keep coming back to is one we can ask before training starts.
**If the network learned exactly what we asked of it, could the sampler
generate the distribution we wanted?**

We could train the two prediction heads on another trillion poker hands.
If we keep sampling the two words independently, even a perfect prediction
of each word’s distribution gives us *high house* one time in sixteen.

Linqi Zhou and I develop this argument in
[our paper on inference-time scaling and generative pre-training](https://arxiv.org/abs/2503.07154).

## Related reading

- [Diffusion Forcing](https://arxiv.org/abs/2407.01392)
- [Diffusion via Autoregressive Models](https://arxiv.org/abs/2505.23660)
- [One Step Diffusion via Shortcut Models](https://arxiv.org/abs/2410.12557)
- [Continuous Diffusion for Categorical Data](https://arxiv.org/abs/2211.15089)
- [CoDAR: Continuous Diffusion Language Models are More Powerful Than You Think](https://arxiv.org/abs/2603.02547)
- [ELF: Embedded Language Flows](https://arxiv.org/abs/2605.10938)
- [FlowLM: Few-Step Language Modeling via Diffusion-to-Flow Adaptation](https://arxiv.org/abs/2605.20199)
- Sander Dieleman's ["Flow maps"](https://sander.ai/2026/05/06/flow-maps.html),
  ["Perspectives on diffusion"](https://sander.ai/2023/07/20/perspectives.html),
  and ["Diffusion language models"](https://sander.ai/2023/01/09/diffusion-language.html)
