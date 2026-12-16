# Зимняя сборка: позы игрока, 16.12.2026

Необязательный патч для установленной сборки Minecraft 1.21.1 NeoForge. Это не автообновление лаунчера. Сервер, миры, Bounty и Jackpot не меняются.

1. Полностью закройте игру и лаунчер. Распакуйте [Winter-20261216-visual.zip](./Winter-20261216-visual.zip) в отдельную папку.
2. Откройте в ней PowerShell. Нужен Python 3.11. Укажите путь к папке сборки, где лежат mods и resourcepacks:

```powershell
python -I -B .\update.py "C:\Зимняя сборка\Зимняя сборка"
```

3. Запустите игру как обычно. Проверьте, что Fresh Animations Player Extension 1.1 включён. Если нужен откат, при закрытой игре верните файлы из показанной папки внутри .winter-backups по исходным путям.

Изменения применяются к установленным файлам [Etched 5.1.0](https://modrinth.com/mod/etched/version/h6eJfwiW) и [Fresh Animations Player Extension 1.1](https://modrinth.com/resourcepack/fa-player-extension) от FreshLX. Установщик, исходный код изменённого метода Etched и его лицензия находятся в ZIP. Сами моды, ресурспак и игра не включены.

SHA-256 архива: `207f763eaecc35494ab5f7540c16eaafb28c462f8d21c82be4a113f6fd4483b9`.

## Jackpot 1.0.9

[Официальная страница мода](https://modrinth.com/mod/jackpot/version/cvD3b8ff) и [официальный JAR](https://cdn.modrinth.com/data/2iZthmI0/versions/cvD3b8ff/jackpot-1.0.9.jar). Версия для Minecraft 1.21.1 / NeoForge; нужна одновременно клиенту и серверу. Пока сервер не обновлён, не добавляйте мод в папку игры, с которой подключаетесь к общему серверу. Совместимость входа с прежней сборкой не проверена.

[JAR не перезалит, размер и контрольные суммы записаны здесь.](./jackpot-reference.json)
