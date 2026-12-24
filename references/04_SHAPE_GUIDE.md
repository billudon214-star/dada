# SHAPE GUIDE — Original Indian Studio Toon DNA + Toon Set

Scope: silhouettes, proportions, expressive facial features, clothed limbs, and variable ink line weight.
**Stick-man / white-ball characters are permanently removed.** All characters use our original **Indian Studio Toon DNA** — absorbing the warmth, comic expressiveness, and rich Indian detail of viral Hindi comedy animation while deliberately keeping distinct original proportions, sculpted silhouettes, and seamless clothed limbs so nothing reads as a copy of any reference channel.

## 1. Original Indian Studio Toon DNA (vs. Legacy Stick-Man & Reference Copies)
| Feature | Legacy Stick-Man (REMOVED) | Original Indian Studio Toon DNA (ACTIVE) | How It Stays Original (Not a Copy) |
|---|---|---|---|
| **Head colour & shading** | Flat white ball (`#fdf9f6`), unlit | Natural warm Indian skin tones (`Look.skin`), lower-left cel shadow (`#d9b5a0`), warm forehead/cheek highlight, peach cheek blush | Sculpted slightly taller oval (`RX 0.248 / RY 0.264`) with per-character tapered/square jaw — NOT uniform round chibi balls |
| **Ears & Nose** | No nose, no front ears | Visible front-view ears (with inner curve + optional gold jhumkas/studs) & subtle stylized curved nose | Small curved bridge + soft shadow crescent — NOT a large round chibi button nose |
| **Eyes** | Tiny black dots / deadpan bars | Big expressive **almond-oval eyes** with crisp dark ink outline, white sclera, warm dark-brown iris + pupil (`gaze` tracking), **twin specular catchlights**, and expressive lids (`lid`, `wide`, `half`, `angry`, `cry`, `happy`, `wink`, `tired`) | Stylized almond-oval eyes with warm brown iris ring — NOT perfectly circular bug-eyes |
| **Eyebrows** | Generic black slabs | Tapered organic brush brows matched to `Look.hair` (black/brown for youth, silver/grey for elders) | Dynamic angle + thickness carries deadpan, shock, anger, or warmth |
| **Limbs** | Thin dark 2–3 cm sticks | Full **clothed sleeves** (`L.sleeve ?? L.main`, `68 -> 54 mm` taper) with cuffs, bare skin forearms + optional Indian **bangles**, and clothed **trousers/pyjama** (`72 -> 46 mm`) | **Seamless connected shoulder/elbow/wrist joints** — NO floating detached cylindrical sausage tubes |
| **Hands & Feet** | Dark stick balls | Warm `Look.skin` **4-finger cartoon hands** (`open`, `point`, `thumb`, `fist`) with palm crease; tapered cartoon shoes / sandals | Expressive gesture silhouettes that read clearly at phone scale |
| **Hair & Attire** | 1930s hats & basic shapes | Indian archetypes: `curly`, `spiky`, `elder`, `bun`, `wave`, `part`, `slick`; `pagdi` turban with kalgi & jewel; `kurta`, `saree`, `salwar`, `shirt`, `hoodie`, `baniyan` + lungi; `bindi`, `tilak`, `thickMustache`, `squareGlasses` | Distinct silhouette per character so two neighbours in a shot never share the same head/hair family |

## 2. Rules (Character Craft)
1. **Head = sculpted warm skin-toned oval, never a white ball.** Superellipse exponent `2.0–2.5`; jaw widening `-0.11..+0.15` (tapered youth, broad uncle, soft elder, gentle female oval); subtle shear `±0.03`.
2. **Every character has a clear Indian silhouette signature** (`SHAPES` + `LOOKS` in `charparts.ts`): curly/spiky youth (`aarav`, `kabir`), square-jawed home dad (`papaji`), festive pagdi uncle (`shaadi_papa`), warm saree mom/daadi (`mummy`, `daadi`), traditional kurta uncle (`sharmaji`), neat collared executive (`agent`).
3. **Zero stick limbs:** Upper arms use clothed sleeves (`L.sleeve ?? L.main`), forearms use either full sleeve with cuff or bare `L.skin` (+ `L.bangles` for saree/salwar), legs use clothed `L.pants`, and hands use 4-finger `L.skin` cartoon hands.
4. **Expressive acting (`EXPR`):** Use the full 17-expression set (`neutral`, `happy`, `fake`, `sad`, `cry`, `smirk`, `worried`, `surprised`, `closed`, `wink`, `angry`, `smug`, `tired`, `proud`, `rage`, `grin`, `shock`) plus lip-synced talking visemes (`M`, `A`, `E`, `O`) and `gaze` tracking.
5. **Variable-width ink (`installInk` / `inkRibbon`):** Dark warm ink (`#241726` in Lite, `#2b2920` in Full), heavier on lower/shadow edges, lighter on lit top-right edges, with organic hand-drawn wobble so outlines feel hand-inked rather than mechanical vector strokes.

## 3. Rules (Props / Indian Environments)
1. **Indian environments first:** Build complete, grounded Indian settings matching the script's exact location (chai tapri, mohalla gully, Indian home, shaadi pandal, Diwali balcony, bazaar/shop/clinic/office, village/khet) using flat-toon solids + procedural canvas textures + dark ink outlines.
2. **Hero props read clearly at 1080×1920:** Documents, EMI grids, cheques, kundlis, calendars, bikes, autos, kettles, and signs use bold high-contrast typography and crisp dark ink borders so non-character script beats carry maximum visual punch.
3. **No coplanar faces:** Offset doors, frames, signs, and stamps by at least `0.01 m` from parent walls to prevent z-fighting shimmer.

## 4. Where it lives
- **Lite tier (default):** `code/src/engine/chars/charparts.ts`, `code/src/engine/chars/rig.tsx`
- **Full tier:** `code/src/engine/chars_full/charparts.ts`, `code/src/engine/chars_full/rig.tsx`
- **Cast catalog:** `library/characters/CHARACTERS.md`, `library/characters/characters.json`

## Studio Proportions, Neck & Expression Upgrade (v4 Universal)
- **Balanced Silhouette (`SK`):** Tailored compact torso (`TOP: 0.478, BOT: 0.055`), natural longer legs (`T: 0.215, S: 0.215, FH: 0.038`), natural upper-chest shoulders (`SX: 0.154, SY: 0.396`), and a **visible sculpted skin-toned neck** rising cleanly from the collar (`NECK: 0.468, HC: 0.236`) so the head never looks pasted on a pill/cylinder.
- **22 Expressive Studio Faces (`EXPR`):** Warm almond-oval eyes with fuller iris, subtle upper-eyelid shade, tapered lash line, and dual catchlights (zero blank staring). Modern rounded teeth silhouettes (zero harsh vertical prison-bar grid teeth). Includes `'neutral'`, `'happy'`, `'fake'`, `'sad'`, `'cry'`, `'smirk'`, `'worried'`, `'surprised'`, `'closed'`, `'wink'`, `'angry'`, `'smug'`, `'tired'`, `'proud'`, `'rage'`, `'grin'`, `'shock'`, plus **`'wince'`** (`> <` pain/burn), **`'laugh'`**, **`'confused'`**, **`'relief'`**, **`'hero'`**.
- **24 Natural Actions (`ActName`):** Upgraded dynamic `'flex'` and lively front `'walk'`, plus **`'sip'`** (lifting beverage to mouth), **`'pain'`** (recoil/shudder), and **`'hold'`** (carrying prop cleanly at chest height).
