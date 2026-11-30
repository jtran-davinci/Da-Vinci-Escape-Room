var preloaded_images = []
var preloaded_audio = {}

for (var src of game_assets.images) {
    var image = new Image()
    image.src = src
    preloaded_images.push(image)
}

for (var src of game_assets.audio) {
    var audio = new Audio()
    audio.preload = "auto"
    audio.src = src
    audio.load()
    preloaded_audio[src] = audio
}
