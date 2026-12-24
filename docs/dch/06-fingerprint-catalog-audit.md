# Аудит каталога совместимости
24.12.2026. Локальный HEAD b931c30634583e5db46bb8ef95433b13d588c249. SUPPORTED_SELECTIONS содержит 22 варианта (coder, gyro, qwen, swift, unsloth). Проверка terminal/data/gguf_fingerprints.json на tensors == 912 вернула {}. Следовательно, fallback _candidate_by_layout не может подобрать строку для исследуемого GGUF с 912 тензорами. Это объясняет отказ fallback, но не доказывает совместимость бинарного движка или достаточность добавления fingerprint. S08 FAIL, S09 BLOCKED. Следующий шаг: qwen4_family.py, требования к trunk/PLE, форматам тензоров и штатному запуску. Код и веса не изменены.

## Поиск установленного движка
Первичный поиск *q4*lite* в LocalAppData/Strata и AppData/Strata не дал вывода. Обнаружены три каталога: %LOCALAPPDATA%/ai.strata.desktop, %LOCALAPPDATA%/Strata, D:/AI/Strata. Требуется поиск EXE во всех трёх и проверка CLI. qwen4_family.py содержит PLE Q4/Q8, выбор основного или специализированного движка и rtx30_exact_default_env. Наличие установленного Q4 Lite пока не подтверждено.

## Результат поиска EXE
Обнаружены %LOCALAPPDATA%/Strata/components/engine/0.1.93-windows-x86_64-cuda-cuda13/strata.exe, исполняемый файл strata-visio... (имя обрезано PowerShell), D:/AI/Strata/strata-desktop.exe. Q4 Lite не обнаружен в проверенных каталогах. Get-Command strata не вернул результата. Следующий тест: прямой вызов strata.exe --version и фильтр --help. Поддержка конкретной Qwen4 не подтверждена.
