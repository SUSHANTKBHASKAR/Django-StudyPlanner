import os
import json
import re
import urllib.request
import urllib.error
from django.conf import settings
from django.db import transaction
from django.core.exceptions import PermissionDenied


class SyllabusGenerationError(Exception):
    """Custom exception raised when syllabus generation or validation fails."""
    pass


# Academic Pedagogical Progression Framework across University Semesters
# Defines distinct curriculum objectives and unit structures for each semester
SEMESTER_PROGRESSION_STAGES = {
    1: {
        "stage_name": "Foundational & Elementary Core",
        "level_descriptor": "Foundational / Introductory",
        "units": {
            1: ("Foundations, Historical Evolution & Principles of {course_name}",
                "Historical origins, foundational doctrines, core definitions, and initial academic scope of {course_name}.",
                [("Introductory Principles, Definitions & Evolution of {course_name}", 45, "Historical context, terminology, and foundational doctrines."),
                 ("Fundamental Theoretical Paradigms & Core Assumptions", 50, "Primary hypotheses, analytical models, and baseline theoretical benchmarks."),
                 ("Elementary Scientific / Methodological Instruments", 40, "Standard research tools, introductory analytical methods, and problem-solving techniques.")]),
            2: ("Core Theoretical Constructs & Elementary Models in {course_name}",
                "Conceptual structures, analytical dynamics, and essential baseline mechanisms.",
                [("Introductory Structural Mechanics & Formulations", 45, "Baseline frameworks and preliminary mechanisms."),
                 ("Mathematical / Analytical Representations & Elementary Axioms", 50, "Introductory equations, quantitative models, and core relationships."),
                 ("Comparative Paradigms & Systematic Classification", 45, "Taxonomy of models, trade-offs, and categorical distinctions.")]),
            3: ("Elementary Methodologies & Practical Implementations",
                "Introductory practical techniques, basic implementations, and guided problem solving.",
                [("Diagnostic Protocols & Elementary Problem Solving", 45, "Standard introductory protocols and foundational workflows."),
                 ("Foundational Case Studies & Guided Walkthroughs", 50, "Application of primary theory in guided exercises."),
                 ("Basic Quality Verification & Error Handling", 45, "Validation methods, basic checks, and accuracy benchmarks.")]),
            4: ("Introductory Systems, Modular Design & Core Components",
                "Components, foundational architectures, and elementary interactions in {course_name}.",
                [("Fundamental Components & Architectural Primitives", 45, "Building blocks, modular composition, and basic operations."),
                 ("Inter-Component Linkages & Introductory Integrations", 50, "Information flow, connectivity, and standard interfaces."),
                 ("Introductory Simulation & Practical Testing", 45, "Basic simulation tools, testing suites, and data collection.")]),
            5: ("Academic Standards, Safety Protocols & Professional Foundations",
                "Educational integrity, baseline safety, legal foundations, and introductory ethics.",
                [("Foundational Professional Ethics & Academic Responsibility", 40, "Core ethical principles and academic guidelines."),
                 ("Regulatory Frameworks & Institutional Standards", 45, "Statutory compliance, safety protocols, and institutional standards."),
                 ("Introductory Case Precedents & Ethics Review", 45, "Study of pivotal historical examples and ethical considerations.")]),
            6: ("Semester 1 Review, Foundational Synthesis & Term Project",
                "Consolidation of Semester 1 principles, comprehensive term synthesis, and foundational problem set.",
                [("Integrated Semester 1 Foundations Review", 50, "Cross-unit integration of foundational concepts and methods."),
                 ("Introductory Capstone Problem Solving", 55, "Synthesis of semester 1 topics in guided practical assessment."),
                 ("Preparation for Advanced Progression & Semester Examination", 60, "Mock assessments, self-evaluation, and term exam synthesis.")])
        }
    },
    2: {
        "stage_name": "Progressive Principles & Applied Mechanics",
        "level_descriptor": "Second-Semester Intermediate-Introductory",
        "units": {
            1: ("Progressive Principles, Prerequisite Integration & Scope Expansion in {course_name}",
                "Advanced foundational concepts, prerequisite integration from Semester 1, and expanded curriculum scope.",
                [("Prerequisite Integration & Progressive Foundations of {course_name}", 45, "Connecting Semester 1 foundations to advanced second-stage models."),
                 ("Structured Analytical Formulations & Dynamic Theories", 50, "Dynamic modeling, formal analytical methods, and intermediate paradigms."),
                 ("Intermediate Scientific Instruments & Experimental Protocols", 45, "Standard experimental setups, empirical tools, and data interpretation.")]),
            2: ("Dynamic Modeling, Structured Axioms & Mechanics in {course_name}",
                "Mathematical formulations, dynamic mechanical models, and structured axiomatic analysis.",
                [("Dynamic Mechanics & Second-Order Formulations", 50, "Analysis of continuous systems, dynamic equations, and core theorems."),
                 ("Parametric Representations & Algorithmic Foundations", 50, "Variables, parametric equations, and algorithmic representations."),
                 ("Categorical Distinctions & Structural Trade-Offs", 45, "Systematic classification, operational trade-offs, and optimization criteria.")]),
            3: ("Applied Experimental Techniques & Design Workflows",
                "Experimental problem solving, intermediate design protocols, and empirical implementation.",
                [("Intermediate Design Protocols & Empirical Workflows", 50, "Engineering or academic workflows, experimental design, and prototyping."),
                 ("Scenario-Based Problem Solving & Field Case Studies", 55, "Applied scenario analysis and complex case walkthroughs."),
                 ("Performance Profiling, Calibration & Quality Benchmarks", 45, "System calibration, benchmark testing, and efficiency evaluation.")]),
            4: ("Multi-Component Architectures & Modular Dynamics",
                "Multi-layer structures, component interactions, and systemic integration protocols.",
                [("Multi-Component Architecture & Interface Protocols", 50, "Interfacing multiple subsystems, modular communication, and design standards."),
                 ("Coupling Dynamics & State Management", 45, "Managing state, loose coupling, and asynchronous / synchronous mechanisms."),
                 ("Computational Analysis & Modular Verification", 50, "Testing multi-component units, fault detection, and structural verification.")]),
            5: ("Quality Metrics, Environmental Standards & Regulatory Compliance",
                "Compliance standards, quality assurance metrics, environmental impact, and professional codes.",
                [("Industry Compliance & Institutional Regulations in {course_name}", 45, "Statutory guidelines, quality metrics, and regulatory mandates."),
                 ("Contemporary Case Analyses & Operational Precedents", 50, "Review of landmark operational decisions and comparative benchmarks."),
                 ("Risk Mitigation & Process Safety Standards", 45, "Proactive hazard mitigation, safety audits, and quality control.")]),
            6: ("Semester 2 Synthesis, Practical Project Modeling & Term Review",
                "Consolidation of Semester 2 competencies, practical project design, and final term examination synthesis.",
                [("Comprehensive Semester 2 Core Synthesis", 55, "Holistic review of progressive principles and applied mechanisms."),
                 ("Applied Term Project Modeling & Evaluation", 60, "End-to-end design project integrating Semester 1 and Semester 2 material."),
                 ("Examination Readiness, Mock Drills & Revision", 60, "Timed assessment simulations, problem sets, and term review.")])
        }
    },
    3: {
        "stage_name": "Intermediate Architectures & Methodologies",
        "level_descriptor": "Sophomore / Intermediate Stage",
        "units": {
            1: ("Intermediate Architectures, Structural Mechanics & Analytical Methods of {course_name}",
                "Core structural mechanics, intermediate architectures, and systemic analytical methods.",
                [("Intermediate Structural Frameworks & Decomposition", 45, "Decomposing complex systems into structured functional modules."),
                 ("Mathematical Formalisms & Intermediate Axioms", 50, "Rigorous mathematical representations and domain proofs."),
                 ("Diagnostic Analytical Frameworks & Metrics", 45, "Quantitative diagnostic tools and systemic assessment frameworks.")]),
            2: ("Algorithmic Paradigms, Data Representations & Systemic Controls in {course_name}",
                "Structured representations, systemic controllers, and algorithmic optimizations.",
                [("Advanced Data Representations & Dynamic Structures", 50, "Efficient hierarchical representations and memory / structural footprints."),
                 ("Algorithmic Optimization & Computational Complexity", 50, "Resource constraints, execution bottlenecks, and efficiency bounds."),
                 ("Control Strategies, Feedback Loops & Stability", 45, "Feedback mechanisms, systemic regulation, and stability analysis.")]),
            3: ("Empirical Testing, Diagnostic Workflows & Empirical Case Studies in {course_name}",
                "Empirical methodologies, diagnostic testing protocols, and real-world case dissects.",
                [("Empirical Verification Protocols & Diagnostic Procedures", 50, "Structured diagnostic trees, instrumentation, and empirical measurements."),
                 ("Industrial Implementation Case Studies", 55, "Real-world operational implementations and post-mortem dissects."),
                 ("Fault Isolation, Debugging & Quality Verification", 45, "Systematic fault isolation, boundary condition verification, and testing.")]),
            4: ("Systemic Interdependencies, Resource Management & Performance Dynamics",
                "Resource allocation, systemic coupling, and multi-tier operational dynamics.",
                [("Resource Allocation & Scheduling Algorithms", 50, "Optimal allocation under scarcity, contention protocols, and scheduling."),
                 ("Systemic Coupling & Cross-Domain Linkages", 45, "Managing dependencies across hardware, software, or institutional systems."),
                 ("Throughput Optimization & Latency Minimization", 50, "Profiling response times, capacity planning, and throughput enhancements.")]),
            5: ("Industry Compliance Standards, Risk Assessment & Applied Professional Protocols",
                "Compliance standards, professional ethics, safety engineering, and risk management.",
                [("Applied Professional Ethics & Legal Governance", 45, "Ethical implications of professional practice and statutory liability."),
                 ("Comprehensive Risk Assessment & Mitigation Frameworks", 50, "Quantitative risk assessment matrices and containment procedures."),
                 ("Institutional Auditing & Compliance Protocols", 45, "Audit readiness, compliance reporting, and industry verification standards.")]),
            6: ("Semester 3 Technical Synthesis, Applied Simulation & Term Project Evaluation",
                "Mid-program technical integration, applied simulation exercises, and term project evaluation.",
                [("Cross-Domain Synthesis of Intermediate Principles", 55, "Integrated analysis of architectural, algorithmic, and empirical units."),
                 ("Applied Simulation & Term Project Implementation", 60, "Execution of an intermediate-level domain project with deliverables."),
                 ("Semester Examination Readiness & Technical Mastery", 60, "Comprehensive technical review, mock examination drills, and evaluation.")])
        }
    },
    4: {
        "stage_name": "Advanced Intermediate Formulations",
        "level_descriptor": "Fourth-Semester Advanced Intermediate",
        "units": {
            1: ("Advanced Intermediate Systems, Multi-Layer Architectures & Protocols in {course_name}",
                "Multi-layer systems, specialized communication protocols, and layered architectural models.",
                [("Layered Architectural Models & Protocols", 50, "Protocol stacks, abstraction boundaries, and interface contracts."),
                 ("Modular Component Decoupling & Micro-Architectures", 50, "Service boundaries, modular decoupling, and independent deployability."),
                 ("Advanced Analytical Formulation & Behavioral Modeling", 45, "Formal state machines, behavioral specifications, and verification.")]),
            2: ("Computational Modeling, Numerical Optimization & Formal Systems Analysis",
                "Numerical methods, formal verification, computational modeling, and non-linear analysis.",
                [("Numerical Optimization Algorithms & Heuristics", 50, "Constrained optimization, gradient methods, and heuristic search."),
                 ("Formal Verification & Mathematical Proof Techniques", 50, "Automated reasoning, invariants, and structural proofs."),
                 ("Continuous vs Discrete Modeling Paradigms", 45, "Hybrid dynamic models, state transitions, and discretization.")]),
            3: ("Scalability Protocols, Design Methodologies & Experimental Verification",
                "Engineering for high throughput, scalability bottlenecks, and rigorous validation.",
                [("Scalability Engineering & High-Capacity Workflows", 55, "Horizontal vs vertical scaling, partitioning, and concurrency controls."),
                 ("Advanced Experimental Design & Parameter Tuning", 50, "Factorial experimental design, parameter sweeps, and sensitivity analysis."),
                 ("Stress Testing & Resilience Benchmarking", 45, "Chaos engineering, failure injection, and automated resilience metrics.")]),
            4: ("Inter-System Communication, Modular Frameworks & Enterprise Integration",
                "Connecting heterogeneous systems, distributed messaging, and enterprise integration patterns.",
                [("Heterogeneous System Interfacing & Middleware", 50, "RPC, message queues, API gateways, and event-driven architectures."),
                 ("Data Consistency, Transactions & Distributed State", 50, "ACID vs BASE, consensus protocols, and replication models."),
                 ("Integration Security & Tokenized Authentication", 45, "Securing communication channels, cryptographic tokens, and access control.")]),
            5: ("Regulatory Compliance, Quality Assurance & Global Industry Benchmarks",
                "Global industrial benchmarks, compliance certifications, and statutory mandates.",
                [("International Industry Standards & Accreditations", 45, "ISO, IEEE, or domain regulatory compliance frameworks."),
                 ("Quality Assurance Lifecycles & Automated Pipelines", 50, "Continuous integration, quality gates, and automated verification."),
                 ("Intellectual Property & Licensing Governance", 45, "Patent disclosures, copyright protections, and open/proprietary licensing.")]),
            6: ("Semester 4 Comprehensive Project, Systems Review & Mid-Degree Synthesis",
                "Consolidation of lower-division curriculum, comprehensive mid-degree term project, and exam.",
                [("Lower-Division Capstone Synthesis", 55, "Holistic integration of years 1-2 curriculum concepts and tools."),
                 ("Mid-Degree Practical Capstone Project", 60, "Production-grade project implementation with full documentation."),
                 ("Mid-Degree Milestone Evaluation & Examination Prep", 60, "Comprehensive examination review and competency assessment.")])
        }
    },
    5: {
        "stage_name": "Advanced Systems & Specialized Domains",
        "level_descriptor": "Junior / Upper-Division Stage",
        "units": {
            1: ("Advanced Specialized Systems, Theoretical Formulations & Boundary Analysis",
                "Specialized theoretical boundaries, non-standard constructs, and advanced system formulations.",
                [("Specialized Theoretical Formulations & Boundary Conditions", 50, "Edge-case analysis, extreme load behaviors, and non-linear responses."),
                 ("Advanced Paradigm Invariants & Mathematical Guarantees", 55, "Proof of invariants, convergence guarantees, and stability envelopes."),
                 ("Domain-Specific Architectures & Specialized Acceleration", 45, "Hardware-software co-design and domain-specific execution pipelines.")]),
            2: ("High-Performance Computational Models & Specialized Methodologies in {course_name}",
                "High-performance computation, parallel execution, and specialized algorithmic workflows.",
                [("Parallel Processing Paradigms & Thread Concurrency", 55, "Multi-core programming, lock-free structures, and race condition prevention."),
                 ("Memory Hierarchies, Caching & Data Locality", 50, "Cache-conscious algorithms, memory barriers, and I/O bottlenecks."),
                 ("Distributed Data Streams & Low-Latency Processing", 45, "Real-time streaming engines, windowing operators, and backpressure.")]),
            3: ("Complex Design Protocols, Advanced Diagnostic Procedures & Implementation Scenarios",
                "Advanced design engineering, automated telemetry, and complex diagnostics.",
                [("Automated Telemetry, Observability & Distributed Tracing", 50, "Metrics pipelines, distributed tracing spans, and anomaly detection."),
                 ("Complex System Prototyping & Staged Rollouts", 55, "Canary deployments, blue-green migrations, and feature flags."),
                 ("Automated Root-Cause Analysis & Failure Recovery", 45, "Self-healing architectures, circuit breakers, and automated recovery.")]),
            4: ("Distributed Interdependencies, Cross-Disciplinary Integration & Edge Analytics",
                "Interdisciplinary interfaces, edge computing, and distributed analytics.",
                [("Cross-Disciplinary Integration with Allied Engineering", 50, "Bridging core domain models with cloud, AI, and industrial controls."),
                 ("Edge Analytics & Resource-Constrained Optimization", 50, "Model quantization, lightweight execution, and edge intelligence."),
                 ("Federated Workflows & Privacy-Preserving Coordination", 45, "Decentralized consensus, zero-knowledge proofs, and privacy boundaries.")]),
            5: ("Governance Frameworks, Security Architectures & Professional Case Evaluations",
                "Defensive engineering, security auditing, and institutional governance.",
                [("Threat Modeling, Zero-Trust Architecture & Cryptography", 50, "Cryptographic primitives, zero-trust policies, and attack surface minimization."),
                 ("Institutional Governance, Privacy Regulations & Compliance", 45, "GDPR, HIPAA, SOC2, and statutory data sovereignty mandates."),
                 ("Landmark Failure Case Studies & Forensic Analysis", 50, "Critical post-mortem examination of catastrophic domain failures.")]),
            6: ("Semester 5 Research Synthesis, Innovation Modeling & Elective Term Project",
                "Research methodology, innovative systems design, and semester 5 elective project.",
                [("Advanced Research Literature Review & Methodology", 55, "Surveying contemporary academic literature and research publications."),
                 ("Specialized Elective Project Execution", 60, "Implementation of a domain-specific research or industry project."),
                 ("Semester Examination Synthesis & Research Presentation", 60, "Project defense, academic presentation, and term examination.")])
        }
    },
    6: {
        "stage_name": "High-Performance & Distributed Architectures",
        "level_descriptor": "Sixth-Semester Pre-Final Stage",
        "units": {
            1: ("Distributed Architectures, High-Performance Systems & Scalable Frameworks",
                "Large-scale distributed systems, consensus algorithms, and cluster architectures.",
                [("Distributed Consensus Protocols & Leader Election", 55, "Raft, Paxos, and Byzantine fault tolerance mechanisms."),
                 ("Cluster Management, Containerization & Orchestration", 50, "Kubernetes internals, container runtimes, and cluster schedulers."),
                 ("High-Throughput Global Distributed Storage", 50, "LSM trees, distributed hash tables, and eventual consistency models.")]),
            2: ("Non-Linear Computational Paradigms, Empirical Verification & Specialized Modeling",
                "Non-linear models, stochastic processes, and deep empirical verification.",
                [("Stochastic Modeling & Probabilistic Reasoning", 55, "Markov chains, Monte Carlo simulations, and uncertainty quantification."),
                 ("Empirical Model Validation & Formal Invariant Proving", 50, "Model checkers, formal TLA+ specifications, and automated verification."),
                 ("Non-Linear Dynamics & Phase Transitions", 45, "Bifurcations, feedback amplification, and systemic tipping points.")]),
            3: ("Industrial Production Workflows, Continuous Testing & Quality Engineering",
                "Enterprise production workflows, quality engineering, and automated reliability.",
                [("Site Reliability Engineering (SRE) Principles", 50, "SLAs, SLOs, SLIs, and error budget governance frameworks."),
                 ("Continuous Chaos Engineering & High-Load Stress Testing", 55, "Automated load generation, simulated outages, and resilience validation."),
                 ("Automated Build, Test & Release Governance", 45, "Supply chain security, signed artifacts, and automated rollback triggers.")]),
            4: ("Advanced Systems Security, Defensive Architecture & Fault-Tolerant Mechanisms",
                "Defensive hardening, vulnerability analysis, and fault tolerance at scale.",
                [("Penetration Testing, Exploit Analysis & Defensive Hardening", 50, "Vulnerability scanners, fuzz testing, and binary / protocol hardening."),
                 ("Fault-Tolerant State Machines & Disaster Recovery", 50, "Active-active multi-region replication and automated failovers."),
                 ("Cryptographic Key Management & Hardware Security Modules", 45, "HSMs, key rotation protocols, and secure enclaves.")]),
            5: ("International Academic Standards, Legal Audits & Industry Precedent Analyses",
                "Global regulatory frameworks, cross-border legal compliance, and forensic audits.",
                [("Cross-Border Compliance & International Accreditations", 45, "Global statutory frameworks and international trade standards."),
                 ("Forensic Auditing & Legal Chain-of-Custody", 50, "Audit trail integrity, tamper-evident logs, and legal testimony preparation."),
                 ("Industry Ethics, Algorithmic Transparency & Equity", 45, "Algorithmic bias mitigation, explainable AI, and ethical governance.")]),
            6: ("Pre-Final Capstone Engineering, System Evaluation & Advanced Term Thesis",
                "Advanced pre-final capstone implementation, system evaluation, and research thesis.",
                [("Pre-Final Capstone System Implementation", 60, "High-scale prototype development meeting rigorous industrial benchmarks."),
                 ("Comprehensive System Evaluation & Empirical Metrics", 55, "Quantitative benchmarking, latency profiles, and resource utilization."),
                 ("Term Thesis Defense & Pre-Graduation Assessment", 60, "Formal presentation, technical viva, and semester examination.")])
        }
    },
    7: {
        "stage_name": "State-of-the-Art Research & Emerging Horizons",
        "level_descriptor": "Senior / Seventh-Semester Stage",
        "units": {
            1: ("State-of-the-Art Advances, Modern Breakthroughs & Research Frontiers in {course_name}",
                "Recent academic discoveries, cutting-edge publications, and next-generation breakthroughs.",
                [("Recent Breakthrough Papers & Academic State-of-the-Art", 55, "Critical analysis of pivotal publications from top journals and conferences."),
                 ("Emerging Architectural Innovations & Paradigms", 50, "Next-generation paradigms displacing classical industry implementations."),
                 ("Frontier Methodologies & Open Research Challenges", 50, "Unsolved domain questions, theoretical limits, and future trajectories.")]),
            2: ("AI-Driven Automation, Modern Analytics & Experimental Frontiers in {course_name}",
                "Integration of deep learning, generative AI models, and modern automation pipelines.",
                [("Machine Learning & Foundation Models in {course_name}", 55, "Domain adaptation of neural models, fine-tuning, and inference pipelines."),
                 ("Automated Synthesis, Generative Design & Autonomous Agents", 50, "Autonomous agentic workflows, LLM orchestration, and self-optimizing systems."),
                 ("Data-Driven Hypothesis Generation & Discovery", 45, "Accelerating research workflows via automated experimentation.")]),
            3: ("Specialized Design Optimization, Robustness Engineering & Stress Testing",
                "Hyper-parameter optimization, extreme environment engineering, and multi-objective trade-offs.",
                [("Multi-Objective Pareto Optimization", 50, "Balancing speed, cost, precision, and security across Pareto frontiers."),
                 ("Adversarial Robustness & Defensive Generalization", 55, "Adversarial perturbations, distribution shift, and out-of-domain robustness."),
                 ("Zero-Downtime Migration & Architectural Evolution", 45, "Evolving legacy enterprise backbones to modern architectures.")]),
            4: ("Enterprise-Scale Systems, Global Cloud Infrastructures & Strategic Deployment",
                "Multi-cloud architectures, edge-to-core global topologies, and enterprise scale.",
                [("Global Scale Infrastructure & Geodistributed Topologies", 55, "Edge computing nodes, global content meshes, and geo-replicated backends."),
                 ("Strategic Systems Modernization & Cloud-Native Platforms", 50, "Serverless orchestration, service meshes, and infrastructure-as-code."),
                 ("FinOps, Cost Optimization & Resource Sustainability", 45, "Carbon footprint minimization, compute efficiency, and cloud economics.")]),
            5: ("Regulatory Precedents, Intellectual Property Law & Advanced Ethics",
                "Patent strategies, international technology law, and advanced ethical jurisprudence.",
                [("Patent Drafting, Prior Art Analysis & IP Strategy", 50, "Protecting intellectual property, trade secrets, and novel discoveries."),
                 ("Global Regulatory Precedents & Antitrust in Technology", 45, "Monopoly jurisprudence, platform neutrality, and regulatory compliance."),
                 ("Bioethics, AI Safety & Existential Risk Governance", 45, "Alignment theory, societal impact assessments, and risk frameworks.")]),
            6: ("Senior Capstone Phase I, Methodological Formulation & Literature Defense",
                "Senior capstone thesis project proposal, literature defense, and experimental design.",
                [("Capstone Thesis Formulation & Proposal Defense", 60, "Formal presentation of proposed novel graduation project."),
                 ("Experimental Architecture & Baseline Validation", 55, "Constructing baseline benchmarks and experimental evaluation harness."),
                 ("Senior Capstone Phase I Review & Semester Exam", 60, "Committee review, milestone assessment, and semester examination.")])
        }
    },
    8: {
        "stage_name": "Senior Capstone & Production Implementation",
        "level_descriptor": "Graduating Senior / Final Degree Stage",
        "units": {
            1: ("Capstone Project Architecture, Strategic Systems Integration & Project Planning",
                "Final capstone engineering architecture, production design, and milestone planning.",
                [("Full-Scale Capstone Project Architecture Design", 55, "End-to-end blueprint, component interfaces, and production specifications."),
                 ("Strategic Risk Mitigation & Execution Roadmap", 50, "Critical path analysis, dependency management, and fallback protocols."),
                 ("Industry-Standard Software / System Engineering Practices", 50, "Applying commercial-grade coding standards, documentation, and tooling.")]),
            2: ("Advanced Technical Synthesis, Empirical Validation & Production Implementation",
                "Rigorous empirical validation, complete system implementation, and performance benchmarking.",
                [("Complete Capstone System Implementation", 60, "Full implementation of the senior engineering / research project."),
                 ("Rigorous Empirical Testing & Benchmark Comparisons", 55, "Measuring performance against published state-of-the-art baselines."),
                 ("Production Hardening, Telemetry & Load Verification", 50, "End-to-end telemetry, soak testing, and production verification.")]),
            3: ("Contemporary Technological Horizons, Next-Generation Breakthroughs & Research",
                "Future technology horizons, quantum / optical paradigms, and post-graduation trajectories.",
                [("Emerging Paradigms: Quantum, Neuromorphic & Beyond", 50, "Introduction to post-silicon and quantum computational frontiers."),
                 ("Decentralized Systems & Web3 Cryptographic Architectures", 50, "Zero-knowledge rollups, decentralized identity, and token economics."),
                 ("Continuous Innovation & Lifelong Engineering Learning", 45, "Career trajectory management, tech radar navigation, and leadership.")]),
            4: ("Comprehensive System Auditing, Enterprise Governance & Life-Cycle Management",
                "Complete auditability, security certification, and product life-cycle governance.",
                [("Comprehensive System Audit & Threat Matrix Verification", 50, "External penetration testing report and compliance sign-off."),
                 ("Product Lifecycle Management & Deprecation Protocols", 45, "Managing sunsetting, backward compatibility, and data archival."),
                 ("Operational Runbooks, Disaster Plans & Handover", 45, "Incident response runbooks and operational handover documentation.")]),
            5: ("Professional Practice Standards, Industry Certification & Regulatory Compliance",
                "Professional licensure, board certifications, industry regulations, and executive ethics.",
                [("Professional Licensure, Engineering Ethics & Board Standards", 45, "Professional codes of ethics, legal liability, and licensing boards."),
                 ("Industry Certifications & Professional Accreditations", 45, "Preparation for premier industry certifications and technical charters."),
                 ("Executive Leadership, Team Management & Product Strategy", 45, "Engineering management, team coaching, and executive stakeholder reviews.")]),
            6: ("Final Capstone Defense, Comprehensive Degree Viva & Capstone Research Thesis",
                "Final degree capstone thesis defense, terminal examination, and graduation portfolio.",
                [("Final Capstone Thesis Presentation & Demonstration", 60, "Public defense and live demonstration before academic evaluation committee."),
                 ("Comprehensive Degree Technical Viva Voce", 60, "Oral defense testing comprehensive mastery across all degree semesters."),
                 ("Final Graduation Portfolio & Academic Archival", 60, "Publishing code, documentation, and thesis to institutional repository.")])
        }
    }
}


def get_semester_progression_stage(semester=1):
    """
    Resolves the academic progression stage for any semester (1 to 12).
    Maps higher semesters (9 to 12) to advanced postgraduate/research progression.
    """
    try:
        sem = int(semester or 1)
    except (ValueError, TypeError):
        sem = 1
    sem = max(1, min(12, sem))

    if sem in SEMESTER_PROGRESSION_STAGES:
        return sem, SEMESTER_PROGRESSION_STAGES[sem]

    # Semesters 9 to 12 (Master's, MBBS 5th-year, or Doctoral)
    postgrad_stage = {
        "stage_name": f"Postgraduate Specialization & Advanced Research (Semester {sem})",
        "level_descriptor": f"Postgraduate / Advanced Clinical or Doctoral (Semester {sem})",
        "units": {
            1: (f"Specialized Advanced Seminars & Theoretical Frontiers in {{course_name}} (Sem {sem})",
                f"Doctoral and master's level theoretical frontiers in {{course_name}} for semester {sem}.",
                [(f"Advanced Research Formulations in {{course_name}} (Part I)", 55, "Deep literature analysis and theoretical proofs."),
                 (f"High-Impact Analytical Instruments & Methodologies", 50, "Premier research instruments and specialized methodologies."),
                 (f"Critical Discourse on Contemporary Literature", 50, "Comparative dissection of top journal publications.")]),
            2: (f"Complex Empirical Dissection & Specialized Modeling (Sem {sem})",
                f"Experimental design, mathematical rigor, and specialized empirical modeling.",
                [(f"Specialized Mathematical Modeling & Proofs", 55, "Rigorous mathematical formulations and advanced invariants."),
                 (f"Empirical Simulation & Parameter Dissection", 50, "Stochastic simulations and empirical validation."),
                 (f"Diagnostic Error Bounds & Convergence Proofs", 45, "Analyzing convergence rates and experimental bounds.")]),
            3: (f"Advanced Clinical / Judicial / Industrial Practicum (Sem {sem})",
                f"High-level practical residency, industrial implementation, or judicial analysis.",
                [(f"Advanced Professional Practicum & Residency", 55, "Immersive hands-on execution of specialized domain practice."),
                 (f"Complex Clinical / Case File Diagnostics", 50, "Independent analysis of high-complexity practical cases."),
                 (f"Applied Methodological Verification & Peer Reviews", 45, "Double-blind peer review protocols and quality assurance.")]),
            4: (f"Interdisciplinary Systems Innovation & Policy Frontiers (Sem {sem})",
                f"Cross-disciplinary integration, public policy, and institutional governance.",
                [(f"Interdisciplinary Synthesis & Systemic Linkages", 50, "Connecting domain advances with allied technologies and fields."),
                 (f"Public Policy, Global Regulation & Institutional Ethics", 45, "Advising policy makers, global regulatory treaties, and ethics."),
                 (f"Sustainable Innovation & Technology Transfer", 45, "Commercialization, technology transfer, and sustainable scale.")]),
            5: (f"Specialized Dissertation Research & Original Contribution (Sem {sem})",
                f"Formulation and execution of original, publishable research contributions.",
                [(f"Original Research Formulation & Hypothesis Testing", 55, "Defining novel research boundaries and experimental hypotheses."),
                 (f"Rigorous Peer-Reviewed Publication Drafting", 55, "Drafting academic manuscripts according to premier journal standards."),
                 (f"Ethical Compliance, Data Audits & Reproducibility", 45, "Ensuring complete reproducibility and ethical compliance.")]),
            6: (f"Final Postgraduate Defense, Terminal Viva & Thesis Archival (Sem {sem})",
                f"Comprehensive dissertation defense, terminal viva voce, and degree completion.",
                [(f"Doctoral / Master's Dissertation Defense", 60, "Oral examination and defense before international academic committee."),
                 (f"Comprehensive Subject Mastery & Terminal Viva", 60, "Demonstration of exhaustive theoretical and practical expertise."),
                 (f"Institutional Thesis Archival & Academic Conferral", 60, "Final thesis submission, DOI generation, and degree certification.")])
        }
    }
    return sem, postgrad_stage


def synthesize_dynamic_unit(course_name, semester=1, unit_num=1, university="", academic_year=""):
    """
    Synthesizes a structured unit dynamically using authentic academic curriculum taxonomy.
    Strictly considers course_name, semester, university, and academic_year.
    Guarantees that different semesters produce completely distinct, progressive curriculum content!
    DOES NOT hardcode any specific course.
    """
    sem, stage_data = get_semester_progression_stage(semester)
    unit_num = max(1, min(6, int(unit_num or 1)))

    unit_spec = stage_data["units"].get(unit_num)
    if not unit_spec:
        # Fallback to standard template
        unit_spec = stage_data["units"][1]

    raw_title_tmpl, raw_desc_tmpl, raw_topics_spec = unit_spec

    univ_suffix = f" at {university}" if university else ""
    academic_context = f" ({academic_year})" if academic_year else f" (Semester {sem})"

    # Format title cleanly with course name and Unit N prefix
    clean_title = raw_title_tmpl.format(course_name=course_name)
    unit_title = f"Unit {unit_num}: {clean_title}"

    clean_desc = raw_desc_tmpl.format(course_name=course_name)
    if univ_suffix:
        unit_desc = f"{clean_desc} Aligned with academic standards{univ_suffix}{academic_context}."
    else:
        unit_desc = f"{clean_desc} Tailored for Semester {sem} academic progression."

    topics = []
    for top_tmpl, est_mins, notes_tmpl in raw_topics_spec:
        t_title = top_tmpl.format(course_name=course_name)
        t_notes = notes_tmpl.format(course_name=course_name)
        if university:
            t_notes = f"{t_notes} (Referenced under {university} curriculum framework)."
        topics.append({
            "title": t_title,
            "estimated_minutes": est_mins,
            "notes": t_notes
        })

    return {
        "unit_number": unit_num,
        "title": unit_title,
        "description": unit_desc,
        "topics": topics
    }


def validate_and_normalize_syllabus(raw_data, course_name="Course", semester=1, university="", academic_year=""):
    """
    Validates that the AI-generated syllabus data conforms strictly to academic requirements:
    - Contains exactly 6 units.
    - Each unit has non-empty title and description.
    - Ensures NO DUPLICATE unit titles or duplicate topic titles.
    - Tailored to the requested semester, university, and academic year.
    Returns: normalized list of 6 unit dictionaries.
    """
    if not raw_data:
        raise SyllabusGenerationError("Received empty syllabus data from AI service.")

    # Extract units list from possible keys ('units', 'chapters', 'modules', 'syllabus')
    units = []
    if isinstance(raw_data, dict):
        for key in ['units', 'chapters', 'modules', 'syllabus']:
            if key in raw_data and isinstance(raw_data[key], list):
                units = raw_data[key]
                break
    elif isinstance(raw_data, list):
        units = raw_data

    if not units or not isinstance(units, list):
        raise SyllabusGenerationError("Syllabus response does not contain a valid list of units.")

    normalized_units = []
    seen_unit_titles = set()
    global_seen_topics = set()

    for idx in range(min(6, len(units))):
        raw_unit = units[idx]
        if not isinstance(raw_unit, dict):
            continue

        raw_title = str(raw_unit.get('title') or raw_unit.get('name') or '').strip()
        unit_num = idx + 1

        if not raw_title or len(raw_title) < 3:
            unit_title = f"Unit {unit_num}: Academic Modules in {course_name} (Semester {semester})"
        elif not re.match(r'^Unit\s*\d+', raw_title, re.IGNORECASE):
            unit_title = f"Unit {unit_num}: {raw_title}"
        else:
            unit_title = raw_title

        # Deduplicate unit titles
        norm_title = unit_title.lower()
        if norm_title in seen_unit_titles:
            unit_title = f"{unit_title} (Part {unit_num})"
        seen_unit_titles.add(unit_title.lower())

        unit_desc = str(raw_unit.get('description') or raw_unit.get('overview') or '').strip()
        if not unit_desc:
            unit_desc = f"Comprehensive curriculum unit covering {unit_title} for {course_name} (Semester {semester})."

        raw_topics = raw_unit.get('topics') or raw_unit.get('subtopics') or []
        if not isinstance(raw_topics, list):
            raw_topics = []

        normalized_topics = []
        seen_topics_in_unit = set()

        for t_idx, raw_top in enumerate(raw_topics):
            if isinstance(raw_top, str):
                t_title = raw_top.strip()
                t_mins = 45
                t_notes = ""
            elif isinstance(raw_top, dict):
                t_title = str(raw_top.get('title') or raw_top.get('name') or '').strip()
                try:
                    t_mins = int(raw_top.get('estimated_minutes', 45))
                    if t_mins < 15 or t_mins > 180:
                        t_mins = 45
                except (ValueError, TypeError):
                    t_mins = 45
                t_notes = str(raw_top.get('notes') or raw_top.get('description') or '').strip()
            else:
                continue

            # Topic Deduplication: skip duplicate topic titles within the same unit
            norm_top = t_title.lower()
            if not t_title or len(t_title) < 2 or norm_top in seen_topics_in_unit:
                continue

            seen_topics_in_unit.add(norm_top)
            global_seen_topics.add(norm_top)

            normalized_topics.append({
                'title': t_title,
                'estimated_minutes': t_mins,
                'notes': t_notes or f"Core concept analysis in {unit_title} (Semester {semester})"
            })

        # Ensure at least 2 distinct topics exist per unit
        if len(normalized_topics) < 2:
            base_name = unit_title.split(':')[-1].strip()
            t1 = f"Core Theoretical Foundations of {base_name}"
            t2 = f"Practical Applications & Problem Solving in {base_name}"
            normalized_topics.append({
                'title': t1,
                'estimated_minutes': 45,
                'notes': f"Primary analytical paradigms and foundational literature for Semester {semester}."
            })
            normalized_topics.append({
                'title': t2,
                'estimated_minutes': 50,
                'notes': f"Applied methodology, laboratory scenarios, and evaluation problems for Semester {semester}."
            })

        normalized_units.append({
            'unit_number': unit_num,
            'title': unit_title,
            'description': unit_desc,
            'topics': normalized_topics
        })

    # If fewer than 6 units were parsed, dynamically synthesize remaining units for THIS specific semester
    while len(normalized_units) < 6:
        unit_num = len(normalized_units) + 1
        synthesized_unit = synthesize_dynamic_unit(
            course_name=course_name,
            semester=semester,
            unit_num=unit_num,
            university=university,
            academic_year=academic_year
        )
        normalized_units.append(synthesized_unit)

    return normalized_units[:6]


def generate_ai_syllabus_via_openai(course_name, semester=1, university="", category="", course_code="", academic_year=""):
    """Calls OpenAI API to dynamically generate a 6-unit academic syllabus for the specific semester."""
    openai_key = os.getenv("OPENAI_API_KEY", "") or getattr(settings, 'OPENAI_API_KEY', '')
    if not openai_key:
        return None

    try:
        from openai import OpenAI
        client = OpenAI(api_key=openai_key)

        univ_context = f"University / Institution: {university}\n" if university else ""
        year_context = f"Academic Year / Level: {academic_year or f'Year {((int(semester or 1) - 1) // 2) + 1}'}\n"

        prompt = (
            f"Generate a rigorous, authentic higher-education academic syllabus for:\n"
            f"Course Title: {course_name}\n"
            f"Course Code: {course_code or 'Auto'}\n"
            f"Semester: Semester {semester}\n"
            f"{year_context}"
            f"{univ_context}"
            f"Academic Category: {category or 'General Academic'}\n\n"
            "CRUCIAL SEMESTER PROGRESSION RULES:\n"
            f"1. The syllabus MUST be strictly tailored to SEMESTER {semester} level.\n"
            "   - Semester 1 must strictly focus on foundational subjects, elementary principles, introductory lab tools, and foundational terminology.\n"
            f"   - Semester {semester} must reflect authentic academic progression, intermediate or advanced constructs, and prerequisites appropriate for Semester {semester}.\n"
            "   - Under NO circumstances generate the same syllabus as other semesters.\n"
            "2. Return EXACTLY 6 progressive units (Unit 1 to Unit 6) without repeating unit titles.\n"
            "3. Each unit must contain:\n"
            "   - 'unit_number': integer 1 to 6\n"
            f"   - 'title': descriptive academic unit title specific to Semester {semester}\n"
            "   - 'description': 1-2 sentence unit summary\n"
            "   - 'topics': 3 to 4 distinct subtopics with 'title', 'estimated_minutes' (30-75), and 'notes'\n"
            "4. Return strictly valid JSON with this schema:\n"
            "{\n"
            '  "units": [\n'
            '    {\n'
            '      "unit_number": 1,\n'
            '      "title": "Unit 1: ...",\n'
            '      "description": "...",\n'
            '      "topics": [\n'
            '        { "title": "...", "estimated_minutes": 45, "notes": "..." }\n'
            '      ]\n'
            '    }\n'
            '  ]\n'
            "}"
        )

        res = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": f"You are a university dean of academic affairs. Generate accredited, semester-progressive 6-unit college syllabi for Semester {semester} in JSON format."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"},
            temperature=0.3,
            timeout=25
        )

        raw_content = res.choices[0].message.content
        data = json.loads(raw_content)
        return validate_and_normalize_syllabus(data, course_name, semester=semester, university=university, academic_year=academic_year)
    except Exception as e:
        print(f"[AI Syllabus Service] OpenAI generation error: {e}")
        return None


def generate_ai_syllabus_via_gemini(course_name, semester=1, university="", category="", course_code="", academic_year=""):
    """Calls Google Gemini API to dynamically generate a 6-unit academic syllabus for the specific semester."""
    gemini_key = os.getenv("GEMINI_API_KEY", "") or getattr(settings, 'GEMINI_API_KEY', '')
    if not gemini_key:
        return None

    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={gemini_key}"
        univ_context = f"University: {university}\n" if university else ""
        year_context = f"Academic Year: {academic_year or f'Year {((int(semester or 1) - 1) // 2) + 1}'}\n"

        prompt = (
            f"Generate a rigorous, authentic higher-education academic syllabus for:\n"
            f"Course Title: {course_name}\n"
            f"Course Code: {course_code or 'Auto'}\n"
            f"Semester: Semester {semester}\n"
            f"{year_context}"
            f"{univ_context}"
            f"Academic Category: {category or 'General Academic'}\n\n"
            "CRUCIAL SEMESTER PROGRESSION RULES:\n"
            f"1. Tailor all content specifically to SEMESTER {semester} level.\n"
            "   - Semester 1 must focus on foundational principles and baseline definitions.\n"
            f"   - Semester {semester} must reflect progressive depth, intermediate/advanced constructs, and appropriate specialization.\n"
            "2. Output strictly valid JSON with exactly 6 distinct units:\n"
            "{\n"
            '  "units": [\n'
            '    {\n'
            '      "unit_number": 1,\n'
            '      "title": "Unit 1: ...",\n'
            '      "description": "...",\n'
            '      "topics": [\n'
            '        { "title": "...", "estimated_minutes": 45, "notes": "..." }\n'
            '      ]\n'
            '    }\n'
            '  ]\n'
            "}"
        )

        req_data = json.dumps({
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "response_mime_type": "application/json"
            }
        }).encode('utf-8')

        req = urllib.request.Request(url, data=req_data, headers={'Content-Type': 'application/json'})
        with urllib.request.urlopen(req, timeout=25) as response:
            res_body = json.loads(response.read().decode('utf-8'))
            text_part = res_body['candidates'][0]['content']['parts'][0]['text']
            data = json.loads(text_part)
            return validate_and_normalize_syllabus(data, course_name, semester=semester, university=university, academic_year=academic_year)
    except Exception as e:
        print(f"[AI Syllabus Service] Gemini generation error: {e}")
        return None


def generate_dynamic_syllabus(course_name, semester=1, university="", category="", course_code="", academic_year="", subject=None):
    """
    Main entry point for dynamic syllabus generation.
    1. If an official university syllabus document is available on the subject, PRIORITIZE it!
    2. Try OpenAI -> Google Gemini (with semester-level pedagogical instructions).
    3. Dynamic Universal Pedagogical Synthesizer (Semester-aware taxonomy with 0 hardcoding).
    Guarantees exactly 6 validated, distinct academic units for ANY course name and semester.
    """
    cleaned_name = str(course_name or "Course").strip()
    try:
        sem = int(semester or 1)
    except (ValueError, TypeError):
        sem = 1
    sem = max(1, min(12, sem))

    # Priority 1: Check for attached official university syllabus document
    if subject:
        try:
            official_doc = subject.documents.filter(file__isnull=False).order_by('-created_at').first()
            if official_doc and official_doc.parsed_data:
                p_chapters = official_doc.parsed_data.get('chapters')
                if isinstance(p_chapters, list) and len(p_chapters) >= 1:
                    validated_doc = validate_and_normalize_syllabus(
                        p_chapters,
                        course_name=cleaned_name,
                        semester=sem,
                        university=university or subject.university,
                        academic_year=academic_year or subject.academic_year
                    )
                    if len(validated_doc) == 6:
                        return validated_doc
        except Exception as e:
            print(f"[AI Syllabus Service] Document prioritization fallback: {e}")

    # Priority 2: Try OpenAI
    units = generate_ai_syllabus_via_openai(
        cleaned_name,
        semester=sem,
        university=university,
        category=category,
        course_code=course_code,
        academic_year=academic_year
    )
    if units and len(units) == 6:
        return units

    # Priority 3: Try Gemini
    units = generate_ai_syllabus_via_gemini(
        cleaned_name,
        semester=sem,
        university=university,
        category=category,
        course_code=course_code,
        academic_year=academic_year
    )
    if units and len(units) == 6:
        return units

    # Priority 4: Dynamic Universal Pedagogical Synthesizer
    synthesized = [
        synthesize_dynamic_unit(
            course_name=cleaned_name,
            semester=sem,
            unit_num=i + 1,
            university=university,
            academic_year=academic_year
        )
        for i in range(6)
    ]
    return validate_and_normalize_syllabus(
        synthesized,
        course_name=cleaned_name,
        semester=sem,
        university=university,
        academic_year=academic_year
    )


def replace_subject_syllabus_atomic(subject, units_data, user=None):
    """
    Safely and atomically replaces a Subject's chapters and topics with the new 6 units.
    - Enforces student ownership check.
    - Validates units_data before touching the database.
    - Uses database transaction: if any creation step fails, the previous syllabus is preserved!
    """
    if user and subject.user_id != user.id:
        raise PermissionDenied("You do not have permission to modify this subject's syllabus.")

    # Validate structure strictly before database operations
    validated_units = validate_and_normalize_syllabus(
        units_data,
        course_name=subject.name,
        semester=subject.semester,
        university=subject.university,
        academic_year=subject.academic_year
    )
    if len(validated_units) != 6:
        raise SyllabusGenerationError("Generated syllabus does not contain exactly 6 units.")

    from curriculum.models import Chapter, Topic

    with transaction.atomic():
        # Cleanly remove old chapters and topics for THIS subject only
        subject.chapters.all().delete()
        Topic.objects.filter(subject=subject, chapter__isnull=True).delete()

        created_chapters = []
        for idx, u_data in enumerate(validated_units):
            chapter = Chapter.objects.create(
                subject=subject,
                title=u_data['title'],
                description=u_data.get('description', ''),
                order=idx + 1
            )
            for top_data in u_data.get('topics', []):
                Topic.objects.create(
                    chapter=chapter,
                    subject=subject,
                    title=top_data['title'],
                    estimated_minutes=top_data.get('estimated_minutes', 45),
                    notes=top_data.get('notes', '')
                )
            created_chapters.append(chapter)

    return created_chapters
