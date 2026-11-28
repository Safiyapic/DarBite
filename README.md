# DARfood — AUI Hackathon Prototype

DARfood combines a SolidWorks-designed meal station with an app that compares declared meal ingredients and allergens with a user's dietary profile.

[Open the app demo](https://smartfood-box-aui-demo.aitsoussik.chatgpt.site/)

[View the SolidWorks design and process](<DARfood_A3_SolidWorks_Design_Process (1).pdf>)

The browser app works. Sensor readings are simulated. Arduino connectivity and solar power are proposed hardware features.

The complete application source is in the dist folder.

## Run

Open `dist/index.html` directly to try profiles and meal matching, or serve `dist/` using `python -m http.server 8080 --directory dist`. A secure HTTPS origin and a compatible browser are required for camera access. No npm install or build is required.

## Implemented

- Optional preferred name, English/French/Arabic interface, allergen flags, dietary preferences, custom ingredient phrases.
- Device-local profile persistence and deletion. Profiles are not put in QR URLs or sent to an application server. Each browser/device has its own profile; this is not a shared-account system.
- Five **fictional demo records**, including one incomplete record to demonstrate missing-data behavior. These are not an official AUI menu, verified recipes, or verified nutritional analyses.
- Deterministic matching, declared `may contain` matches, and explicit missing cross-contact information. `No declared matches` never means allergen-free.
- Search, record-aware filtering, QR meal URLs, downloadable QR PNGs and manual meal codes.
- Camera QR detection using the browser's BarcodeDetector when supported; manual code entry and native phone-camera scanning remain available when unsupported.
- Larger text, contrast control, semantic form fields and live announcements, RTL Arabic and browser speech synthesis where available.
- A **clearly labelled sensor simulation**. It makes no hardware/network requests and offers no food-freshness, pathogen or allergen assessment.

## Data and matching algorithm

`dist/logic.js` contains sample records, allergen IDs, and the independently testable `assessMeal()` function.

1. Match selected profile IDs against the record's declared allergen IDs.
2. Match those IDs against separately declared `mayContain` IDs.
3. Match custom ingredient phrases against the ingredient list in all three languages after Unicode normalization. These are literal whole-phrase matches, not a medical ontology. Synonyms, hidden ingredients, preparation details and incomplete declarations may be missed.
4. Compare optional vegetarian/vegan preferences. If halal information is requested and absent, report unknown; do not infer certification from ingredients.
5. Keep missing ingredient/allergen records explicitly incomplete, even if the matching arrays are empty. Kitchen cross-contact unknowns remain visible.

The UI flags matches; it does not rank medical severity or recommend a meal as safe.

## QR flow

QR → `?meal=M02` → sample record lookup → current device's profile → matching → meal details. No health data is encoded in the QR. The currently packaged printable QR images use the hosted project origin. If you host this project elsewhere, regenerate the QR PNGs with that new origin before printing.

## Proposed hardware — not implemented

DHT22 → chamber-air temperature/RH; MQ135 → gas-sensor signal for a defined, calibrated purpose; Arduino → wireless transport. The gas sensor does not detect allergens or determine food freshness. Solar panel → compatible charger → protected battery → regulated supply. Electrical sizing, battery runtime, hygiene, food-service approval and physical hardware testing remain work for a real deployment. No live sensor readings, real solar output or real calorimetry are claimed.

## Files

- `dist/index.html`: app entry point.
- `dist/app.js`: interface, profile persistence, localization, routing, camera and accessibility controls.
- `dist/logic.js`: meal data and matching algorithm.
- `dist/styles.css`: responsive interface.
- `dist/assets/logo.png`: the team's generated SmartFood Box logo.
- `dist/assets/qr-M01.png` through `qr-M05.png`: scannable sample meal URLs.
- `test-logic.cjs`: meaningful tests for matching, missing records, normalization and QR parsing. Run `node test-logic.cjs`.

## Presenting honestly

Working software: local profiles, deterministic matching, navigation and QR links. Simulated: chamber readings. Proposed: Arduino/solar integration and cafeteria-managed meal records. AI helped draft the interface, implementation and tests. The team should review the code, understand matching limitations and record its own corrections and validation before submission.

The source can be uploaded to the team's GitHub repository. No API keys or paid services are needed for this static prototype.
