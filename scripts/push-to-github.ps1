# push-to-github.ps1 - one command to publish this folder to your GitHub repo (Windows PowerShell).
#
# What it does:
#   1. clones https://github.com/qdxnnyq/catgame into a temporary folder (your own clone is never touched)
#   2. copies this version's files in: public\, src\, scripts\, .github\, wrangler.jsonc, README.md, AGENTS.md, .gitignore
#      (uploads\ and artifacts\ are never copied)
#   3. shows you exactly what changed, asks once, commits and pushes to main
#   4. the "Deploy to GitHub Pages" workflow then puts it live at https://qdxnnyq.github.io/catgame/
#
# Usage (from the unzipped folder):
#   powershell -ExecutionPolicy Bypass -File scripts\push-to-github.ps1
#   ...or just double-click scripts\push-to-github.cmd
# Options: -Repo owner/name   -Branch main   -Remote <git url>   -Message "text"   -Yes   -DryRun
#
# Signing in: uses the git sign-in you already push with (Git Credential Manager shows a browser sign-in window).
param(
  [string]$Repo = "qdxnnyq/catgame",
  [string]$Branch = "main",
  [string]$Remote = "",
  [string]$Message = "",
  [switch]$Yes,
  [switch]$DryRun
)

$ErrorActionPreference = "Continue"

function Fail([string]$text) {
  Write-Host ""
  Write-Host $text -ForegroundColor Red
  exit 1
}

$Src = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path (Join-Path $Src "public\index.html"))) {
  Fail "Can't find public\index.html next to the scripts folder. Unzip the whole download first, then run this script again."
}
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Fail "git is not installed. Install Git for Windows from https://git-scm.com/downloads, reopen this window and run the script again."
}

if (-not $Remote) { $Remote = "https://github.com/$Repo.git" }
$owner = ($Repo -split "/")[0].ToLower()
$name = ($Repo -split "/")[1]
$PagesUrl = "https://$owner.github.io/$name/"
$ActionsUrl = "https://github.com/$Repo/actions"

$Tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("catgame-push-" + [Guid]::NewGuid().ToString("N").Substring(0, 8))
New-Item -ItemType Directory -Path $Tmp -Force | Out-Null
$Clone = Join-Path $Tmp "repo"

Write-Host "-> Cloning $Remote ..."
git clone --quiet --branch $Branch $Remote $Clone *> $null
if ($LASTEXITCODE -ne 0) {
  git clone --quiet $Remote $Clone *> $null
  if ($LASTEXITCODE -ne 0) {
    Remove-Item -Recurse -Force $Tmp -ErrorAction SilentlyContinue
    Fail "Could not clone $Remote . Check the repo name and your internet connection."
  }
  Write-Host "   (branch '$Branch' not found yet - using the repo's default branch as a base)"
}
Push-Location $Clone
git checkout -q -B $Branch 2>$null | Out-Null

# ---- copy this version's files into the clone ----
foreach ($d in @("public", "src", "scripts", ".github")) {
  $from = Join-Path $Src $d
  if (Test-Path $from) {
    $to = Join-Path $Clone $d
    # robocopy /MIR makes the clone's folder an exact copy of ours; exit codes 0-7 mean success
    $null = robocopy $from $to /MIR /NFL /NDL /NJH /NJS /NP
    if ($LASTEXITCODE -ge 8) {
      Pop-Location; Remove-Item -Recurse -Force $Tmp -ErrorAction SilentlyContinue
      Fail "Could not copy the '$d' folder into the temporary repo copy (robocopy exit code $LASTEXITCODE)."
    }
  }
}
foreach ($f in @("wrangler.jsonc", "README.md", "AGENTS.md", ".gitignore")) {
  $from = Join-Path $Src $f
  if (Test-Path $from) { Copy-Item -Force $from (Join-Path $Clone $f) }
}
# never publish local-only stuff
foreach ($local in @("uploads", "artifacts")) {
  $p = Join-Path $Clone $local
  if (Test-Path $p) { Remove-Item -Recurse -Force $p -ErrorAction SilentlyContinue }
}

git add -A
git diff --cached --quiet
if ($LASTEXITCODE -eq 0) {
  Pop-Location; Remove-Item -Recurse -Force $Tmp -ErrorAction SilentlyContinue
  Write-Host ""
  Write-Host "Your GitHub repo already has this exact version - nothing to push." -ForegroundColor Green
  Write-Host "Live link (after the last deploy finished): $PagesUrl"
  exit 0
}

Write-Host ""
Write-Host "Changes that will be pushed to $Repo ($Branch):"
git diff --cached --stat | Select-Object -Last 30 | ForEach-Object { Write-Host "  $_" }
Write-Host ""
if (-not $Message) { $Message = "Update Danai's Cat House ($(Get-Date -Format 'yyyy-MM-dd'))" }
if ($DryRun) {
  Pop-Location; Remove-Item -Recurse -Force $Tmp -ErrorAction SilentlyContinue
  Write-Host "(dry run) would commit as: $Message"
  exit 0
}
if (-not $Yes) {
  $answer = Read-Host "Push these changes to $Repo ($Branch)? [y/N]"
  if ($answer -notmatch "^(y|yes)$") {
    Pop-Location; Remove-Item -Recurse -Force $Tmp -ErrorAction SilentlyContinue
    Write-Host "Cancelled - nothing was pushed."
    exit 0
  }
}

$gitName = (git config user.name); if (-not $gitName) { $gitName = "Danai Cat House" }
$gitEmail = (git config user.email); if (-not $gitEmail) { $gitEmail = "cat-house@users.noreply.github.com" }
git -c "user.name=$gitName" -c "user.email=$gitEmail" commit -q -m $Message
if ($LASTEXITCODE -ne 0) {
  Pop-Location; Remove-Item -Recurse -Force $Tmp -ErrorAction SilentlyContinue
  Fail "Could not create the commit."
}

Write-Host "-> Pushing to $Repo ..."
git push -u origin $Branch 2>&1 | ForEach-Object { Write-Host "   $_" }
if ($LASTEXITCODE -ne 0) {
  Write-Host "   First push didn't go through - trying to rebase on the latest GitHub copy and push once more ..."
  git pull --quiet --rebase origin $Branch 2>&1 | Out-Null
  if ($LASTEXITCODE -eq 0) {
    git push -u origin $Branch 2>&1 | ForEach-Object { Write-Host "   $_" }
  }
  if ($LASTEXITCODE -ne 0) {
    Pop-Location; Remove-Item -Recurse -Force $Tmp -ErrorAction SilentlyContinue
    Write-Host ""
    Fail ("GitHub did not accept the push.`n  If git asked for a username/password: GitHub no longer accepts account passwords over https.`n  Git Credential Manager (installed with Git for Windows) should open a browser sign-in window - use that.`n  Or install the GitHub CLI from https://cli.github.com, run  gh auth login  then  gh auth setup-git,  and run this script again.")
  }
}

Pop-Location
Remove-Item -Recurse -Force $Tmp -ErrorAction SilentlyContinue
Write-Host ""
Write-Host "Pushed to https://github.com/$Repo" -ForegroundColor Green
Write-Host "  GitHub Actions is now deploying. Watch it here:  $ActionsUrl"
Write-Host "  Once the run is green (usually under two minutes), your link is live:"
Write-Host "      $PagesUrl" -ForegroundColor Cyan
Write-Host "  Open it and hard-refresh (Ctrl+F5)."
Write-Host ""
Write-Host "  First time only: if that link gives a 404, open https://github.com/$Repo/settings/pages"
Write-Host "  and set Source to 'GitHub Actions' (the repo must be Public)."
exit 0
