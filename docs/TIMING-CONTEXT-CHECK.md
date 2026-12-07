# TIMING_CONTEXT_S=5 on already-passing Nitnem tracks (T7)

Check of whether the opt-in 5 s context harms Nitnem tracks that already pass. Run with the existing pilot
(`scripts/timing/v2/pilot.py` on `feature/kirtan-timing-v2`), own timing home on L:, nothing published.

Result: 4 of 4 tracks that passed before still pass (1 stays line-level, 2 stay verified-word, 1 line-level
moves up to verified-word). Word starts within 500 ms: 94.1% to 98.8%; median error 0.04 s. None got worse.

Limits: 4 Nitnem tracks only; synthetic kirtan got worse with 5 s (84% to 74%), so the default stays 1 s and 5 s stays
opt-in. Widen the sample before changing the default for recited banis. Full table: MORNING-REPORT-4.md.
