# DCH Strata — журнал установки и испытаний

Дата: 24.12.2026. Цель: Strata + Qwen4 + Goose Desktop, сравнение с LM Studio. Оригинальный код не изменяем.

## Рабочий ПК
Windows 10 Pro, Ryzen 5 7600X (по предыдущей инвентаризации), RTX 3060 Ti 8192 MiB, NVIDIA 610.88, CUDA driver capability 13.3 (не подтверждает наличие SDK), RAM 63.1 GB по Strata. C: свободно 145.50 GB, D: 656.71 GB на момент диагностики. Git 2.46.0.windows.1, Ubuntu WSL2 running. До выгрузки модели VRAM 6250/8192 MiB.

## Репозиторий
Форк Dach1980/Strata, main. Пользователь подтвердил успешное выполнение:
```powershell
git clone https://github.com/Dach1980/Strata.git D:\Projects\Strata
git -C D:\Projects\Strata remote add upstream https://github.com/Niko1221/Strata.git
git -C D:\Projects\Strata remote -v
```
origin и upstream подтверждены. SHA локального checkout не проверен.

## Установка
Оригинальный релиз v0.2.41: https://github.com/Niko1221/Strata/releases/tag/v0.2.41
Файл Strata-0.2.41-windows-x64-setup.exe. SHA256: 51fd1e95110b74b8f0ac7f5c58ea4b75692b48bd925dd50d29f35945ad7d43de — совпадение с GitHub release digest подтверждено выводом Get-FileHash. Первый запуск подтверждён скриншотом. Русский интерфейс. Автоопределение RTX 3060 Ti и драйвера PASS. Предложен движок 548 MB; переход к выбору модели подтверждён. Точная версия установленного движка, путь установки и фактическая выгрузка LM Studio не проверены. Рекомендовано lms unload --all перед запуском модели.

## Импорт модели
LM Studio lms ls: qwen/qwen4-35b-a3b, qwen4exp, 36.98 GB, первоначально LOADED. Каталог C:\AI\models\lmstudio-community\Qwen4-35B-A3B-GGUF. Strata обнаружила Qwen4-35B-A3B-Q4_K_M.gguf (36 GB) и mmproj-Qwen4-35B-A3B-BF16.gguf (0.9 GB). Обнаружение PASS; сопоставление с каталогом Strata FAIL (неизвестная сборка). Интерфейс предлагает «Использовать как собственную сборку…», файлы не изменяются согласно интерфейсу. Ручной импорт — следующий шаг, запуск не подтверждён. Рекомендованный стартовый контекст 8192, фактическое значение не подтверждено. Не скачивать предложенную Qwen3.8-Flash-Next.

## Реестр испытаний
| ID | Проверка | Статус |
|---|---|---|
| S01 | Диагностика GPU и дисков | PASS |
| S02 | Форк и clone, remotes | PASS |
| S03 | SHA256 установщика | PASS |
| S04 | Первый запуск Desktop | PASS |
| S05 | Автоопределение GPU | PASS |
| S06 | Обнаружение локальных GGUF | PASS |
| S07 | Сопоставление с каталогом | FAIL |
| S08 | Ручной импорт | PENDING |
| S09 | Генерация Qwen4 | PENDING |
| S10 | API и Goose/MCP | PENDING |
| S11 | Сравнение LM Studio | PENDING |

Не публиковать ключи API, персональные данные и содержимое рабочих документов. Источник результатов: предоставленные пользователем выводы PowerShell и скриншоты; независимый запуск на ПК не проводился.
