$ErrorActionPreference = 'Stop'
$assets = [ordered]@{}

foreach ($folder in 'images', 'audio') {
    $root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot $folder)).Path
    $assets[$folder] = @(Get-ChildItem -LiteralPath $root -Recurse -File |
        Sort-Object FullName |
        ForEach-Object {
            $path = $_.FullName.Substring($root.Length + 1).Replace('\', '/')
            $url = ($path.Split('/') | ForEach-Object { [Uri]::EscapeDataString($_) }) -join '/'
            "$folder/$url"
        })
}

$manifest = 'var game_assets = ' + (ConvertTo-Json -InputObject $assets)
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'assets.js'), $manifest + [Environment]::NewLine)
