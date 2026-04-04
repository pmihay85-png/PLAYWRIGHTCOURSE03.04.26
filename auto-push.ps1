Set-Location "C:\playwrightcourse"
git add .
$date = Get-Date -Format "yyyy-MM-dd HH:mm"
git commit -m "Auto-commit $date"
git push origin main
