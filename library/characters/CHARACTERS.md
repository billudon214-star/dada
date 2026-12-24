# Character bank — 33 Original Indian Studio Toon Characters

**Zero stick-man / zero white-ball heads.** All characters share our original **Indian Studio Toon DNA** (inspired by viral Hindi comedy animation energy, redesigned with distinct studio proportions so nothing looks like a copy):
- **Warm skin-toned sculpted oval heads** (`Look.skin` with soft lower-left cel-shadow, warm forehead/cheek highlight, subtle peach cheek blush, visible front ears, and a subtle stylized curved nose).
- **Big expressive almond-oval eyes** with crisp dark outline (`#241726`), white sclera, warm dark-brown iris + pupil tracking `gaze`, twin specular catchlights, and hair-matched tapered eyebrows (17 expressions including `cry`, `angry`, `smirk`, `shock`, `happy`, `worried`, `tired`).
- **Seamless clothed & skin-toned limbs** — tapered sleeves with cuffs (`L.sleeve ?? L.main`), clothed trousers/pyjama (`L.pants`), optional bare forearms with Indian bangles (`L.bangles`), and **4-finger skin-toned cartoon hands** (`open`, `point`, `thumb`, `fist`).
- Exact colours/shapes live in `code/src/engine/chars/charparts.ts` (`LOOKS` + `SHAPES`); the rig is `code/src/engine/chars/rig.tsx`.

## Primary Indian Cast (Modern, Family & Everyday India)
| # | id | role | age | costume | shape |
|---|---|---|---|---|---|
| 1 | `aarav` | Everyday young Indian hero / narrator | young man | curly dark hair, rust-orange collared shirt, navy trousers | tapered sculpted oval |
| 2 | `kabir` | Roommate / college friend | young man | spiky tousled hair, teal hoodie with drawstrings, dark jeans | lean tapered oval |
| 3 | `papaji` | Classic Indian dad (home) | middle-aged man | greying elder hair, square glasses, mustache, white ribbed baniyan & purple checkered lungi | broad square jaw |
| 4 | `mummy` | Indian mother / homemaker | adult woman | neat dark bun, red bindi, gold earrings, emerald saree with gold border & bangles | soft oval |
| 5 | `daadi` | Warm Indian grandma / naani | elderly woman | silver-white bun, round gold glasses, earrings, cream-gold saree & bangles | warm soft pear |
| 6 | `sharmaji` | Traditional uncle / neighbour | senior man | silver elder hair, thick walrus mustache, red tilak, cream kurta-pyjama | broad uncle jaw |
| 7 | `shaadi_papa` | Festive Indian dad / wedding host | middle-aged man | red-gold pagdi turban with kalgi & emerald jewel, thick mustache, maroon festive kurta | wide expressive jaw |
| 8 | `agent` | Bank / office / delivery executive | adult man | neat slick hair, sky-blue collared shirt, belt, dark trousers | upright tapered oval |
| 9 | `ananya` | Modern young Indian woman | young woman | wavy dark hair, coral salwar-kameez with gold dupatta, bindi, bangles & earrings | gentle narrow oval |
| 10 | `munna` | Indian kid / mischievous boy | child | spiky hair, bright mustard striped tee, blue shorts | compact youth oval |

## Azamgarh / Rural & Government India Cast
| # | id | role | age | costume | shape |
|---|---|---|---|---|---|
| 11 | `lalbihari` | Small-town everyman | adult man | side-part hair, mustache, off-white kurta-pyjama | sculpted oval |
| 12 | `chacha` | Scheming / senior uncle | senior man | grey elder hair, thick mustache, mustard kurta, brown Nehru jacket | wide jaw |
| 13 | `babu` | Government clerk / officer | adult man | slick hair, square glasses, mustache, khaki suit | squarish clerk |
| 14 | `patni` | Village wife | adult woman | bun, red bindi, earrings, brick-red saree with gold pallu & bangles | soft oval |
| 15 | `gramin1` | Villager / bystander 1 | adult man | side-part, mustache, sky-blue kurta-pyjama | broad oval |
| 16 | `gramin2` | Elder villager | elderly man | white elder hair, round glasses, thick mustache, cream kurta & navy Nehru jacket | gentle oval |
| 17 | `gramin3` | Village woman 1 | adult woman | bun, bindi, earrings, teal saree with cream border & bangles | soft oval |
| 18 | `gramin4` | Young villager | young man | curly hair, sage-green kurta-pyjama | tapered oval |
| 19 | `gramin5` | Village woman 2 | adult woman | bun, bindi, earrings, saffron-orange saree with red border & bangles | soft oval |
| 20 | `gramin6` | Senior villager | adult man | parted hair, mustache, peach kurta & brown Nehru jacket | wide jaw |

## Classic Cast (All Upgraded to Non-Stick Toon DNA)
`goldman`, `woman`, `man`, `grandma`, `youngman`, `youngwoman`, `shopper`, `shopper2`, `kid`, `magee`, `preacher`, `rancher`, `cop` — all retained for backward compatibility and upgraded with warm skin-toned heads, expressive eyes, and clothed limbs.

## Make your own
Copy any entry in `LOOKS` / `SHAPES` (`code/src/engine/chars/charparts.ts`) and customize:
- `hairStyle`: `curly` | `spiky` | `elder` | `part` | `slick` | `bun` | `wave` | `bob` | `kid`
- `hat`: `pagdi` | `cap` | `fedora` | `cloche` | `boater` (optional)
- `outfit`: `kurta` | `saree` | `shirt` | `hoodie` | `salwar` | `baniyan` | `suit` | `vest` | `overalls` | `dress` | `kid`
- Face details: `skin`, `bindi`, `tilak`, `mustache`, `thickMustache`, `glasses`, `squareGlasses`, `earrings`, `bareForearm`, `bangles`, `jacket`
- Add the new id to `Who` in both `chars/charparts.ts` and `chars_full/charparts.ts`.

Expressions (`Expr`): `neutral`, `happy`, `fake`, `sad`, `cry`, `smirk`, `worried`, `surprised`, `closed`, `wink`, `angry`, `smug`, `tired`, `proud`, `rage`, `grin`, `shock` — plus lip-synced talking visemes (`M`, `A`, `E`, `O`).