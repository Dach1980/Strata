# Аудит установленного движка CUDA13
24.12.2026. Прямой вызов strata.exe --version вернул strata 0.1.93 (PASS). Фильтр --help показал --ple-gguf PATH (original second GGUF shard), --no-ple (diagnostic ablation), --ple-io, --native-head-gguf, --embd-gguf, --native-dense-gguf, --draft mtp|dflash2 и упоминание Qwen4. Справка предупреждает: WITHOUT IT LAYER 1's PLE IS SILENTLY SKIPPED. Не использовать --no-ple для приёмки корректности. Наличие параметров не подтверждает запуск конкретной Q4_K_M, CUDA вычисления ещё не испытаны. Следующий шаг: первые 45 строк --help, исследование формата входных весов и штатного преобразования. Q4 Lite пока не обнаружен, код и веса не изменены.

## Уточнение CLI
Справка generate: --pack DIR, --tokens LIST / --tokens-file PATH, --gpu LIST. --ple-gguf PATH: required PLE table (original second GGUF shard); with --native, the model's shard that holds per_layer_token_embd.weight when not given. Это указывает на автоматический выбор PLE в native-режиме, но поддержка единого GGUF не доказана. Также доступны KV fp16/int8/q4_0/k8v4, kv-grow. PowerShell NativeCommandError при выводе справки в stderr не является доказательством отказа вычислений. Следующий шаг: точная семантика --native, проверка наличия PLE-тензора и типов загрузчика. Запуск весов ещё не выполнялся.

## PLE и VRAM
Локальная tensor_types подтвердила per_layer_token_embd.weight:6 (Q5_0), blk.1.ple_conv1d.weight:1 (F16), ple_key.weight:12 (Q4_K), ple_norm_conv/key/query.weight:0 (F32), ple_value.weight:12 (Q4_K). Наличие PLE в едином GGUF подтверждено; поддержка Q5_0 движком не проверена. CLI --native SHARD1 подтверждён. NVIDIA RTX 3060 Ti: total 8192, used 6318, free 1707 MiB. Следующий шаг: выгрузить LM Studio, повторить VRAM, уточнить ограничитель генерации. Запуск модели не выполнен.

## Освобождение VRAM
lms unload --all: Unloaded 1 model (qwen/qwen4-35b-a3b), PASS. После выгрузки RTX 3060 Ti: total 8192, used 2016, free 6009 MiB. Прирост свободной VRAM 4302 MiB. Фильтр справки с native\b захватил native-* и не показал ограничитель генерации; требуется точный фильтр с пробелом после имени параметра. Нативная загрузка и генерация не выполнялись; достаточность VRAM не доказана.

## S09.1 — план первого native smoke test
CLI подтвердил --native SHARD1, --max-new N (default 16), --max-context N (default 4096), --expert-cache N (default 0). Предложен generate --native <existing Qwen4 Q4_K_M GGUF> --tokens "1,2,3" --max-new 8 --max-context 512 --expert-cache 0 --gpu 0. PLE не отключается. Отдельный pack не передаётся: проверяется возможность штатной загрузки native; требования к pack и совместимость PLE Q5_0 остаются неподтверждёнными. Тест проверяет загрузку/вычисления, не качество текста. Статус PENDING, результат ещё не получен.

## S09.1 — результат и S09.2
S09.1 FAIL (CLI syntax): фактический журнал начинается с `unknown argument: generate`, хотя справка показывает `strata generate`. Загрузка модели не подтверждена, совместимость весов не оценена. S09.2 PENDING: удалить аргумент generate, сохранить остальные параметры и добавить --ram-keep-gib 8 (резерв RAM), отдельный журнал S09.2-native-test.log. PLE не отключать. Исходники и GGUF не изменяются.

## S09.2 — фактический результат FAIL
Исправленная команда дошла до проверки архитектуры. Движок распознал sm_86 AMPERE и сообщил об активации 28 оптимизаций, включая RTX30_Q4 и ADAPT_FETCH (последняя не гарантирует bit-for-bit одинаковый текст). Фатальная ошибка: `strata generate: qwen4exp.block_count = 40, the kernels are compiled for 48`. Основной установленный engine 0.1.93 CUDA13 несовместим с числом блоков данной GGUF. Генерация BLOCKED; PLE Q5_0 не испытан. Изменение каталога fingerprints не устраняет ограничение ядер. Следующий шаг: исследование Q4 Lite и штатных 40-блочных сборок, без модификации GGUF или обхода проверки.
