# Voix du jeu : sources et licences

| Fichier | Source | Licence |
|---|---|---|
| `voix.onnx` | [Piper, voix fr_FR-upmc-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR/upmc/medium), entraînée sur les enregistrements [Jessica](https://github.com/marytts/upmc-jessica-data) et [Pierre](https://github.com/marytts/upmc-pierre-data) de l'UPMC | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (données d'entraînement) |
| `piper_phonemize.js`, `.wasm`, `.data` | [piper-wasm 1.0.0](https://github.com/diffusion-studio/piper-wasm), qui contient [espeak-ng](https://github.com/rhasspy/espeak-ng) | MIT pour piper-wasm, [GPL 3.0 ou ultérieure](GPL-3.0.txt) pour espeak-ng |
| `ort.wasm.min.js`, `ort-wasm-simd.wasm` | [ONNX Runtime Web 1.18.0](https://github.com/microsoft/onnxruntime) | [MIT](ONNXRUNTIME-LICENSE.txt) |

Modifications : les poids de `voix.onnx` sont enregistrés en demi-précision (16 bits) ;
`piper_phonemize.data` ne garde que les données françaises et anglaises d'espeak-ng, et la liste
de fichiers de `piper_phonemize.js` a été adaptée en conséquence.
