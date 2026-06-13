$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$cardsDir = Join-Path $projectRoot "assets\cards"
New-Item -ItemType Directory -Force -Path $cardsDir | Out-Null

$major = @(
  @{ File = "RWS_Tarot_00_Fool.jpg"; Name = "major-00-fool.jpg" },
  @{ File = "RWS_Tarot_01_Magician.jpg"; Name = "major-01-magician.jpg" },
  @{ File = "RWS_Tarot_02_High_Priestess.jpg"; Name = "major-02-high-priestess.jpg" },
  @{ File = "RWS_Tarot_03_Empress.jpg"; Name = "major-03-empress.jpg" },
  @{ File = "RWS_Tarot_04_Emperor.jpg"; Name = "major-04-emperor.jpg" },
  @{ File = "RWS_Tarot_05_Hierophant.jpg"; Name = "major-05-hierophant.jpg" },
  @{ File = "RWS_Tarot_06_Lovers.jpg"; Name = "major-06-lovers.jpg" },
  @{ File = "RWS_Tarot_07_Chariot.jpg"; Name = "major-07-chariot.jpg" },
  @{ File = "RWS_Tarot_08_Strength.jpg"; Name = "major-08-strength.jpg" },
  @{ File = "RWS_Tarot_09_Hermit.jpg"; Name = "major-09-hermit.jpg" },
  @{ File = "RWS_Tarot_10_Wheel_of_Fortune.jpg"; Name = "major-10-wheel-of-fortune.jpg" },
  @{ File = "RWS_Tarot_11_Justice.jpg"; Name = "major-11-justice.jpg" },
  @{ File = "RWS_Tarot_12_Hanged_Man.jpg"; Name = "major-12-hanged-man.jpg" },
  @{ File = "RWS_Tarot_13_Death.jpg"; Name = "major-13-death.jpg" },
  @{ File = "RWS_Tarot_14_Temperance.jpg"; Name = "major-14-temperance.jpg" },
  @{ File = "RWS_Tarot_15_Devil.jpg"; Name = "major-15-devil.jpg" },
  @{ File = "RWS_Tarot_16_Tower.jpg"; Name = "major-16-tower.jpg" },
  @{ File = "RWS_Tarot_17_Star.jpg"; Name = "major-17-star.jpg" },
  @{ File = "RWS_Tarot_18_Moon.jpg"; Name = "major-18-moon.jpg" },
  @{ File = "RWS_Tarot_19_Sun.jpg"; Name = "major-19-sun.jpg" },
  @{ File = "RWS_Tarot_20_Judgement.jpg"; Name = "major-20-judgement.jpg" },
  @{ File = "RWS_Tarot_21_World.jpg"; Name = "major-21-world.jpg" }
)

$suits = @(
  @{ Prefix = "Wands"; Slug = "wands" },
  @{ Prefix = "Cups"; Slug = "cups" },
  @{ Prefix = "Swords"; Slug = "swords" },
  @{ Prefix = "Pents"; Slug = "pentacles" }
)

$rankNames = @(
  "ace", "two", "three", "four", "five", "six", "seven",
  "eight", "nine", "ten", "page", "knight", "queen", "king"
)

$cards = New-Object System.Collections.Generic.List[object]
$major | ForEach-Object { $cards.Add($_) }

foreach ($suit in $suits) {
  for ($i = 1; $i -le 14; $i++) {
    $rank = $rankNames[$i - 1]
    $num = "{0:D2}" -f $i
    $cards.Add(@{
      File = "$($suit.Prefix)$num.jpg"
      Name = "$($suit.Slug)-$num-$rank.jpg"
    })
  }
}

foreach ($card in $cards) {
  $encodedFile = [uri]::EscapeDataString($card.File)
  $url = "https://commons.wikimedia.org/wiki/Special:Redirect/file/$encodedFile"
  $outFile = Join-Path $cardsDir $card.Name
  if (Test-Path -LiteralPath $outFile) {
    Write-Host "Skipping $($card.Name)"
    continue
  }

  $downloaded = $false
  for ($attempt = 1; $attempt -le 4; $attempt++) {
    try {
      Write-Host "Downloading $($card.Name)"
      Invoke-WebRequest `
        -Uri $url `
        -OutFile $outFile `
        -MaximumRedirection 5 `
        -UserAgent "TarotAssetDownloader/0.1 (local development)"
      $downloaded = $true
      Start-Sleep -Seconds 3
      break
    } catch {
      if ($attempt -eq 4) {
        throw
      }

      $waitSeconds = 20 * $attempt
      Write-Host "Retrying $($card.Name) in $waitSeconds seconds"
      Start-Sleep -Seconds $waitSeconds
    }
  }

  if (-not $downloaded) {
    throw "Failed to download $($card.Name)"
  }
}

Write-Host "Downloaded $($cards.Count) files to $cardsDir"
