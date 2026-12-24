# Qwen4 — аудит формата и требований импорта

24.12.2026. LM Studio JSON: qwen/qwen4-35b-a3b@q4_k_m, GGUF, qwen4exp, Q4_K_M 4 bit, sizeBytes 36981194598, vision true, trainedForToolUse false, maxContextLength 1048576. Источник lmstudio-community/Qwen4-35B-A3B-GGUF. Флаг tool use не доказывает невозможность MCP; требуется испытание.

Локальный grep подтвердил специализированный путь qwen4exp_q4_lite в discovery.py, models.py, pictures.py, drafting.py. Релиз 0.2.41 содержит strata-q4-lite 0.1.93 CUDA12/13 Windows; установка этого компонента не подтверждена.

models.py (main, blob 318d754230e5d4bb8df11dbff3da7c758c6cc89f), строки 349–382: _QWEN4_HEADERS содержит UD-Q4_K_XL (912 tensors, payload 36228357632, Q4_K/Q5_K/Q6_K) и UD-IQ4_XS (912, 32025533952, IQ4_XS/Q4_K/Q5_K). _qwen4_published_gguf требует два шарда и проверяет имена, размеры и заголовки. Это не исчерпывающий список всех поддерживаемых вариантов. _candidate_by_layout (688+) использует data/gguf_fingerprints.json, SUPPORTED_SELECTIONS, точное число тензоров, ненулевое пересечение экспертных форматов и близость payload. Причина конкретного отказа ещё не доказана. Следующий шаг: read-only inspect_metadata и plan_import на локальных GGUF, проверка версии checkout. Код и веса не изменены.
