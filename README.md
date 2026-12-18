# Pulso 3D · Combate local

**[Leer la conversación](Conversacion.md)** · [Descargar todos los archivos en ZIP](https://github.com/dmourullo/pulso-3d/archive/refs/heads/main.zip) · [Ver el peluche original](Imagenes/Calabu.jpeg)

Esta copia del 18 de diciembre de 2026 contiene las dos versiones del juego y el código fuente de **Pulso 2**. No se actualiza automáticamente al continuar el chat.

## Jugar en otro PC

1. Inicia sesión en GitHub con la cuenta propietaria, descarga el ZIP y usa **Extraer todo**.
2. Abre [Pulso 2.exe](Juegos/Pulso%202.exe) en Windows o [Pulso 2.html](Juegos/Pulso%202.html) con Edge o Chrome. El HTML es autónomo: no necesitas instalar nada ni conectarte a internet para jugar. En GitHub, el HTML se muestra como código; abre la copia descargada.
3. Elegid luchador con **A/D** y **←/→**. Pulsad **Intro** para empezar o **C** para abrir la guía. **P** pausa el combate y **V** desde la pausa vuelve al selector.

| Acción | J1 | J2 |
| --- | --- | --- |
| Moverse | A / D | ← / → |
| Saltar / agacharse | W / S | ↑ / ↓ |
| Puño / patada | F / G | J / K |
| Pulso / definitiva | H / R | L / I |
| Combo | F → F → G | J → J → K |

Retroceder bloquea los golpes altos. Para bloquear bajos, mantén atrás y abajo. Los golpes bajos se ejecutan con abajo y puño o patada. La definitiva requiere un 100 % de energía.

![Calabú ejecutando Noche de brujas](Imagenes/Noche%20de%20brujas.png)

La primera edición está en [Pulso.exe](Juegos/Pulso.exe) y [Pulso.html](Juegos/Pulso.html).

## Continuar el desarrollo

Abre la carpeta extraída o el repositorio en Copilot y utiliza [Conversacion.md](Conversacion.md) como contexto. Las fuentes de la segunda versión están en [Codigo](Codigo). El juego no necesita estas herramientas para ejecutarse.

Para recompilar desde PowerShell en Windows con Node.js 24, npm y el compilador de .NET Framework:

```powershell
Set-Location .\Codigo
npm.cmd install --no-save --package-lock=false three@0.170.0 esbuild@0.25.12 @fontsource/barlow-condensed@5.3.1 @fontsource/space-grotesk@5.3.1
node --test .\match.test.mjs
node .\build.cjs
& "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /optimize+ /platform:anycpu /win32icon:pulso.ico /reference:System.Windows.Forms.dll "/resource:Pulso 2.html,Pulso.html" "/out:Pulso 2.exe" .\Pulso.cs
```
