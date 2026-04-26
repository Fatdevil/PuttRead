# PuttRead

PuttRead är en mobilapp som hjälper golfare att läsa greener genom att mäta lutning med telefonens inbyggda sensorer.

**Detta projekt är en MVP-version ("Boring but accurate first").**

## Setup
1. Klona/öppna projektet.
2. Kör `npm install` för att installera alla beroenden.
3. Kör `npm run start` för att starta Expo, och välj iOS eller Android.

## Measurement Alignment Rule (MVP)
För MVP-versionen gäller en strikt regel för hur telefonen placeras under mätning:

* Alla mätpunkter ska placeras på en **rak referenslinje** mellan bollen och hålet.
* Telefonen måste ligga platt med **skärmen uppåt**, och **övre kanten (top edge) måste peka rakt mot hålet**.

Detta gör att:
* **Pitch** representerar uppför/nedför längs med puttlinjen.
* **Roll** representerar sidolutningen som skapar break.

*Användaren ska inte rotera telefonen fritt eller försöka följa en gissad kurvad puttlinje.* Vid långa puttar med kraftig sidolutning kommer appen att visa en varning om att läsningen är ungefärlig. Avancerad kurvad/korridor-scanning kommer i en senare version.

## Core Calculation Model (V1)
Appen använder telefonens inbyggda DeviceMotion/Accelerometer för att matematiskt beräkna lutningen på greenen. Kärnlogiken ligger helt frikopplad från UI:t i `src/core`.

1. **Kalibrering (Case Offset)**: 
   Telefoner och skal är sällan helt platta på baksidan (kamerabumps etc). Genom att mäta en yta (Reading A), rotera telefonen 180 grader och mäta samma yta igen (Reading B), kan appen isolera den systematiska lutningen som kommer från själva telefonen. 
   `offset = (readingA + readingB) / 2`

2. **Slope (%)**:
   Vinkeln i grader (pitch/roll) från sensorn räknas om till klassisk green-lutning i procent:
   `slopePercent = Math.tan(angleRadians) * 100`

3. **Break Direction**:
   Räknas ut baserat på om den normaliserade sido-lutningen är positiv eller negativ (Right-to-Left eller Left-to-Right).

4. **Aim Point Approximation**:
   En enklare empirisk formel används i V1 för att uppskatta hur mycket bollen faller baserat på puttlängd, sido-lutning och green speed (stimp).
   `aimPointCm = puttLengthMeters * abs(sideSlopePercent) * stimpFactor * 5.0`

5. **Stability Detection**:
   Innan ett mätvärde accepteras analyseras en buffer av sensordata. Om skillnaden mellan max och min pitch/roll överstiger 0.5 grader under ett 1.5-sekundersfönster bedöms telefonen vara instabil ("wobbling"), och systemet väntar tills den ligger helt stilla.
