# Blog wodatlenisen
## Obsługa hugo
### Żeby odpalić bloga lokalnie:
```
hugo server -D
```

### Żeby stworzyć nowy post:
```
hugo new nazwa-posta.md
```

### Wersja do publikacji

W systemie Linux zainstaluj Hugo Extended 0.139.3, ImageMagick z obsługą
HEIC, Bash, file i rsync. W katalogu repozytorium uruchom:

```bash
bash scripts/build.sh
```

Skrypt generuje od nowa katalog `public/` i usuwa z niego pliki nieobecne
w bieżącej wersji strony. Nie zapisuj tam własnych plików. Oryginały
w `static/images/` pozostają bez zmian. Zdjęcia JPEG są optymalizowane
do 2560 pikseli na dłuższym boku (jakość 90) i zachowywane w oryginalnej
postaci, jeśli wynik zajmuje więcej miejsca. Zdjęcia HEIC z rozszerzeniem
JPG są konwertowane na JPEG. Adresy zdjęć pozostają te same.

Sprawdź odnośniki lokalne poleceniem `python3 scripts/check-site.py`.
GitHub Actions sprawdza każdą propozycję zmiany. Po aktualizacji gałęzi
`main`, codziennie o 04:00 UTC oraz po ręcznym uruchomieniu na `main`
publikuje wyłącznie zawartość katalogu `public/` na GitHub Pages.
Samo polecenie `hugo` nie optymalizuje zdjęć. Skrypt zatrzyma publikację
po osiągnięciu 900 MB.

W ustawieniach Pages wybierz źródło GitHub Actions i domenę
`wodatlenisen.site`. Strona używa ścieżek względem głównego katalogu
domeny. Podgląd w podkatalogu `/blog/` nie odzwierciedla docelowych ścieżek.
