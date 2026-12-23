---
layout: cv-archive
title: "CV"
permalink: /cv/
author_profile: true
redirect_from:
  - /resume
---

{% include base_path %}

Member of Technical Staff at [Judgment Labs](https://www.judgmentlabs.ai/) with experience in AI agents, retrieval systems, and applied machine learning. I build prototypes, evaluate trade-offs, and write about what I learn.

Work Experience
------
* <span class="cv-date">Dec 2026 - Present:</span> **Member of Technical Staff**, [Judgment Labs](https://www.judgmentlabs.ai/)

* <span class="cv-date">May 2025 - Dec 2026:</span> **Founding Engineer**, [Janet AI](https://www.janet.ai/), San Francisco, CA
  * Built AI agent workflows involving orchestration, tool integrations, memory, and failure recovery.

* <span class="cv-date">Jul 2025 - Apr 2026:</span> **Software Engineer**, Artian AI, New York, NY
  * Worked on client integrations for AI software.

* <span class="cv-date">Jun 2024 - Present:</span> **Founder and Lead AI Engineer**, NeuroAbility Foundation (formerly InkSight AI), Cornell eLab
  * Built an accessible STEM note-taking tool with real-time speech-to-text and multimodal processing.
  * Led a three-person team through Cornell’s entrepreneurship accelerator.

* <span class="cv-date">Nov 2024 - Jun 2025:</span> **Software Engineer**, Cornell AI Innovation Lab
  * Developed a retrieval-augmented chatbot and analytics dashboard for veterinary and agricultural applications.

Selected Projects and Writing
------
* **[Coding Agent Repair Benchmark](/portfolio/cerebras-repair-lab/)** · Built a Python harness and 20 synthetic repair tasks to compare a single patch attempt with two test-and-repair workflows. Documented the evaluation method and scripted replay.
* **[Wafer-Scale Softmax](/portfolio/wafer-scale-softmax/)** · Built an interactive reference model comparing two communication schedules across processing tiles. Checked both against a stable softmax implementation.
* **[Semantic Retrieval](/Semantic-Retrieval/)** · Wrote a developer guide to embeddings, retrieval evaluation, query expansion, and hybrid search.

Education
------
* Postgraduate training in Neuroscience, Harvard University, 2025 - 2026
* M.Eng. in Computer Science (AI Concentration), Cornell University, 2024 - 2025
* B.A. in Mathematics (CS Concentration, with Honors), Cornell University, 2021 - 2024

Research Experience
------
* <span class="cv-date">Nov 2024 - Present:</span> **Independent Researcher, Multimodal Learning**, Cornell University
  * Advisor: Prof. Jennifer Sun
  * Developing multimodal STEM video dataset and AI-assisted annotation tool for vision-language model evaluation

* <span class="cv-date">Nov 2024 - May 2025:</span> **Research Assistant, Robot Learning**, EmPRISE Lab, Cornell University
  * Implemented ROS-based motion planning and A* path-finding for autonomous navigation

* <span class="cv-date">Aug 2023 - Aug 2024:</span> **Research Assistant, LLM Compression**, Cornell University
  * Advisor: Prof. Anil Damle
  * Researched low-rank compression techniques for BERT using randomized numerical linear algebra

* <span class="cv-date">Aug 2023 - Jan 2024:</span> **Researcher, Deep Learning**, Cornell University
  * Advisor: Prof. Yunan Yang
  * Investigated knowledge distillation under noisy labels and Sobolev bounds for neural operators

* <span class="cv-date">Jun 2023 - Aug 2023:</span> **Researcher, Numerical Analysis**, Ohio State University
  * Advisor: Prof. John Holmes
  * Derived parabolic PDEs for options pricing using SDEs; implemented finite difference schemes in MATLAB

* <span class="cv-date">May 2022 - Aug 2022:</span> **Nexus Research Scholar**, Cornell University
  * Advisors: Prof. Ray Jayawardhana and Dr. Laura Flagg
  * Built ML pipeline for solar flare classification using PCA and SVM

* <span class="cv-date">Dec 2021 - May 2022:</span> **Undergraduate Researcher, Orbital Mechanics**, SIOS Lab, Cornell University
  * Implemented orbital dynamics simulation and PD control for starshade station-keeping

Skills
------
* **AI engineering:** Agent orchestration, tool integration, RAG, LLM/VLM evaluation, model compression, multimodal learning
* **Languages:** Python, TypeScript/JavaScript, SQL, C/C++, Java, MATLAB, Julia, Bash
* **Frameworks and tools:** PyTorch, TensorFlow, Transformers, NumPy, Pandas, OpenCV, React, Figma, Jira
* **Infrastructure and parallel computing:** Git, Docker, Linux, CI/CD, AWS, Azure, ROS, CUDA, MPI, OpenMP

Publications
------
<ul class="cv-credits">{% for post in site.publications reversed %}
    {% include archive-single-cv.html %}
{% endfor %}</ul>

Talks
------
<ul class="cv-credits">{% for post in site.talks reversed %}
    {% include archive-single-talk-cv.html  %}
{% endfor %}</ul>

Teaching Experience
------
* <span class="cv-date">Jul 2025 - Present:</span> **Python Tutor**, Coding4Youth
* <span class="cv-date">Aug 2021 - Jan 2025:</span> **Programming & Mathematics Tutor**, GoPeer

Honors & Awards
------
* **Cornell Tech Entrepreneurship Showcase** (2025)
* **Cornell eLab Student Startup Accelerator** (2024)
* **NSF LEAPS-MPS Grant** (2023)
* **Nexus Research Scholar** (2022)

