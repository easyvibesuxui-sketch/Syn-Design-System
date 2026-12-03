# SAM · Notification Center და Add Equipment ცხრილი (სესიის შეჯამება)

ეს ფაილი იმისთვისაა, რომ სხვა აგენტმა ან დეველოპერმა სამუშაო ჩატის წაკითხვის გარეშე გააგრძელოს.
ბოლო განახლება: 2026-12-03.

## 1. მიზანი

1. **SAM-ში ახალი მოდული ადმინისტრაციაში (Settings → Notification Center):**
   - IoT ალერტების სია;
   - ალერტების ისტორია;
   - ალერტის შექმნის ნაკადი.
   აწყობილია Figma-ს ეკრანებითა და Syn დიზაინ-სისტემით, mono repo-ს პრინციპით. EquipmentProfile რეპო ნიმუშად იყო აღებული.
2. **Add Equipment ცხრილი (IoT Alerts Manager → ალერტზე ტექნიკის მიბმა):** Fleet Database-ის სტილის ცხრილი, საერთო (SHARED) პაკეტად, რომ SAM-მაც და RAM-მაც გამოიყენონ. ბრიფი:
   - 10 სვეტი;
   - სორტი და ფილტრი სვეტებზე;
   - Status, Tags და Crew მოხსნილია;
   - ქცევა V15 პროტოტიპის, ვიზუალი Syn-ის. V15: https://syniotecequipmentexplorerv15vercel.vercel.app/
3. **Figma:** Add Equipment-ის ყველა მდგომარეობა Figma-ში, მხოლოდ Syn ლაიბრერის კომპონენტებით, და კოდი და Figma ერთმანეთს მისადაგებული.

## 2. რა გაკეთდა

### კოდი (რეპო `Syn-Design-System`, ბრენჩი `claude/trusting-ptolemy-gui87s`)

Commit-ები, ძველიდან ახლისკენ:

| commit | შინაარსი |
| --- | --- |
| `14dd48c` | monorepo + SAM აპი Notification Center-ით |
| `4ff6dd0` | საერთო Add Equipment ცხრილი (V15 ქცევა, Syn ვიზუალი) |
| `734e9bf` | სვეტის resize handle გაგანიერდა; destination ფილტრი "kind"-საც ეძებს |
| `0e198cf` | ცხრილი Figma-ს ეკრანს მიესადაგა (იხ. ქვემოთ) |
| `9c9d34d` | ცარიელი შედეგის სათაური და ტექსტი Figma-ს მიხედვით |

**Root:**
- `package.json`: workspaces `["packages/*","apps/*"]`; სკრიპტები `sam:dev`, `sam:build`, `sam:typecheck`.
- `README.md`: Monorepo სექცია.

**`packages/shared-equipment` (`@syn/shared-equipment`), SHARED ცხრილი:**
- `src/types.ts`:
  - `EquipmentRecord`, `TreeNode`, `EquipmentFilters`, `Sort`, `SortKey`, `TextColumn`, `TextFilter`;
  - `NO_TRACKER = '__none__'`, `emptyFilters()`.
- `src/sampleData.ts`: V15-ის 12 ჩანაწერი, Category და Branch ხეები, ტრეკერების სია (`sampleTrackers`). API-ს ჩანაცვლებამდე.
- `src/logic.ts`:
  - `applyFilters`, `applySort` (ცარიელი მნიშვნელობები ყოველთვის ბოლოს);
  - `matchText` (Contains, Equals, Starts with, Ends with; case-insensitive);
  - `destinationText` (სახელი, დეტალი და kind ერთად), `signalRecency`, `flatten`, `labelOf`, `descendants`.
- `src/filters.tsx`: ფილტრის პანელები Syn-ის `OptionList` და `DropdownPanel`-ზე. საკუთარი ძებნა არ აქვთ, ქვემოთ "Clear" და Amber "Save". ცვლილება მხოლოდ Save-ზე ინახება (draft state).
  - `TextFilterPanel`: Syn `Select` პირობისთვის და `TextField`.
  - `TreeFilterPanel`: Category და Branch ხე, multiple.
  - `OptionsFilterPanel`: Tracker.
  - `withWholeNodes(tree, leaves)`: არჩეულ ფოთლებს უმატებს ყველა კვანძს, რომლის ფოთლებიც სრულადაა არჩეული. ასე იპოვება ტექნიკა, რომელიც თავად მშობელ კვანძზეა მიბმული (მაგ. რეგიონი "Bayern").
  - `treeOptions`, `treeLeaves`.
- `src/Popover.tsx`, `FilterPopover`: პანელს ათავსებს header ღილაკის ქვეშ; portal-ია და ხვდება უახლოეს `<dialog>`-ში (drawer-ში). Escape და გარეთ დაჭერა პანელს ხურავს Save-ის გარეშე. Escape-ს აქვს `preventDefault` და `stopPropagation`, რომ drawer არ დაიხუროს.
- `src/cells.tsx`:
  - `DestinationCell`: ხატულა, სახელი და დეტალი ფრჩხილებში, ერთ ხაზზე;
  - `QrCode` (`qrcode-generator`), `ImeiCell` (QR გადიდების Dialog-ით);
  - `SignalCell`: recency წერტილი და თარიღი `formatDateTime` ფორმატით, მაგ. "1 Mar 2025 8:47";
  - `LocationCell`: ღილაკი "See location", რომელიც ხსნის პანელს მისამართით, ბოლო სიგნალის დროით და Google Maps ბმულით.
- `src/EquipmentSelectTable.tsx` + `.css`: ცხრილი. დეტალები §4-ში.
- `README.md`: სვეტები, ქცევა, ვარაუდები.

**`apps/sam` (`@syn/sam`), SAM აპი:**
- `vite.config.ts` და `tsconfig.json`: alias-ები `@syn/design-system` და `@syn/shared-equipment`, წყაროს კოდზე.
- `src/App.tsx`: hash router, `#/settings/<section>`.
- `src/layout/AppShell.*`: EquipmentProfile-დან პორტირებული.
- `src/shared/LineTabs.*`, `src/shared/ActionMenu.*`.
- `src/modules/administration/AdministrationModule.tsx` + `Administration.css`.
- `src/modules/administration/notification-center/`:
  - `NotificationCenter.tsx/.css`;
  - `AlertsTab.tsx` (ძებნა, Type და Status ფილტრები, "Add Alert"), `AlertHistoryTab.tsx`, `AlertParts.tsx`;
  - `ChooseAlertTypeDialog.tsx`: ალერტის ტიპის არჩევა;
  - `CreateAlertDrawer.tsx`: შექმნა და რედაქტირება;
  - `WorkingHoursField.tsx`: 24 საათიანი TimeField;
  - `GeofenceMap.tsx`: Leaflet, პოლიგონის ხატვა;
  - `EquipmentPicker.tsx`: Drawer, რომელშიც `EquipmentSelectTable`-ია; ფუტერი "Discard" / "Submit";
  - `data.ts`: იყენებს `sampleEquipment`, `sampleNow = 2026-11-24T10:30`;
  - `useAlerts.ts`: localStorage key `sam-alerts-v2`; `?empty` URL-ში ცარიელ სიას აჩვენებს.

**გაშვება:**
```bash
npm install
```
```bash
npm run sam:dev
```
```bash
npm run sam:typecheck
```
```bash
npm run sam:build
```
Picker-ის გახსნა: `#/settings/notification-center` → "Add Alert" → ალერტის ტიპი → "Add equipment" (⊕).

### Figma (ფაილი `Y9mIWBhREjY2aJotdjw3YQ`, "SAM (Design)")

ყველაფერი გვერდ **Test**-ზეა (`18098:67676`), ორ რიგად:
https://www.figma.com/design/Y9mIWBhREjY2aJotdjw3YQ/SAM--Design-?node-id=18098-67676

**რიგი 1, ცხრილის ეკრანები (1920×1267, ერთმანეთისგან 200px):**

| ეკრანი | node |
| --- | --- |
| Add Equipment · Default | `18114:69261` (მომხმარებლის ფრეიმი, Administration-დან გადმოტანილი) |
| Category filter open | `18126:1359` |
| Filter and sort applied | `18140:3308` |
| Nothing selected (Submit disabled) | `18140:1651` |
| All selected | `18140:2482` |
| Partial selection | `18145:1479` |
| Row hover | `18140:4947` |
| Empty result | `18140:4117` |

**რიგი 2, popup-ები (ერთმანეთისგან 120px):**

| popup | node |
| --- | --- |
| Text filter | `18105:1522` |
| Category filter | `18105:1592` |
| Branch filter | `18105:1735` |
| Tracker filter | `18105:1853` |
| `⋮` სორტის მენიუ | `18126:2350` |
| Branch dropdown ძებნით | `18126:2400` |
| Current location | `18105:1938` |
| QR dialog | `18105:1958` |

## 3. გადაწყვეტილებები და მიზეზები

- **ერთი ეკრანი, 10-ივე სვეტით:** მომხმარებლის მოთხოვნით ცხრილი გვერდზე არ სქროლავს. სიგანეები Figma-დანაა (ცხრილი 1232px), ტექსტი 10px (Syn `caption-1`), გრძელი მნიშვნელობები "…"-ით მთავრდება. თუ კონტეინერი ვიწროა, სქროლი მაინც მუშაობს და Select, Image და Inventory Number sticky რჩება.
- **მონიშვნა შავი 1px ბორდერია (radius 2) და არა ლურჯი ფონი.** ასეა ყველგან SAM-სა და RAM-ში.
- **ფილტრის პანელებს შიდა ძებნა არ აქვთ.** მომხმარებლის თქმით, ძებნა უკვე ზედა Branch და Category dropdown-ებშია (Syn `Select searchable multiple`).
- **Clear / Save და არა "Done".** ეს ლაიბრერის "Location filter" პატერნია, ამიტომ ცვლილება მხოლოდ Save-ზე ინახება.
- **სორტი `⋮` სვეტის მენიუშია** (Fleet DB-ის "filter + ⋮"), Syn `OptionList`-ით: Sort ascending, Sort descending, Not sorted. Last Signal-ზე: Oldest first, Newest first.
- **Figma-ში მხოლოდ Syn ლაიბრერის კომპონენტები გამოიყენება. საკუთარი ელემენტების შექმნა აკრძალულია** (მომხმარებლის მკაცრი მოთხოვნაა). გამოყენებულია:
  - Location filter;
  - Select list / list barrell (ხე);
  - Multi Select list;
  - Check box- dropdown;
  - Search input-Small;
  - Dropdown;
  - Buttons large;
  - Checkbox 20 px;
  - ფაილის არსებული "List is empty" ბლოკი (`1331:39175`) ცარიელი მდგომარეობისთვის;
  - ფაილის არსებული popup (`14085:94431`) QR dialog-ისთვის.
- **გამონაკლისები, სადაც ლაიბრერიაში შესაბამისი მდგომარეობა არ არის:**
  - ნაწილობრივი მონიშვნის ტირი: "Selected" checkbox, ✓ დამალულია და დამატებულია თეთრი 10×2 ტირი, როგორც Syn-ის კოდში;
  - აქტიური ფილტრის და სორტის ხატულა: არსებული ხატულა გაფერადდა Eerie Black-ით;
  - Branch წერტილის ფერი: `#9000FE`.
- **Branch წერტილი სტრუქტურის ფერია** (Fleet DB). დროებით ყველგან `#9000FE`-ია, CSS ცვლადი `--seq-structure-color`.
- **HTML→Figma იმპორტი (`html_to_figma`) უარყოფილია.** შედეგი ცუდი იყო: ლაიბრერი არ იყო გამოყენებული და ხატულები დაიკარგა. Figma-ში ელემენტები მხოლოდ `use_figma`-ით და ლაიბრერის ინსტანსებით უნდა შეიქმნას.
- **Signal recency:** Mantis 12 საათამდე, Honey 24 საათამდე, Vermilion უფრო ძველი. ეს ვარაუდია და დასადასტურებელია.

## 4. ტექნიკური დეტალები

**რეპო და Git:**
- `easyvibesuxui-sketch/Syn-Design-System`. რეპო **საჯაროა**: დიზაინის screenshot-ები და შიდა მონაცემები არ დაკომიტო (ადრე ასეთი commit დაიბლოკა).
- სამუშაო ბრენჩი: `claude/trusting-ptolemy-gui87s`. PR მხოლოდ მომხმარებლის თხოვნით.
- `vendor/syn-design-system`-ს და EquipmentProfile-ის Syn-ს მფლობელის ნებართვის გარეშე არ ეხები.

**სტეკი:**
- npm workspaces, React 18, TypeScript, Vite.
- Syn ტოკენები: `--syn-*`, `src/styles/tokens.css`.
- Leaflet, `qrcode-generator`.
- Playwright Chromium წინასწარ დაყენებულია.

**Syn კომპონენტები, რომლებსაც ცხრილი იყენებს** (`@syn/design-system`): `Button`, `Checkbox`, `EmptyState`, `Icon`, `OptionList`, `DropdownPanel`, `Select`, `TextField`, `Dialog`, `Drawer`.

**სვეტები და სიგანეები** (`EquipmentSelectTable.tsx`, `COLUMNS`; Select სვეტი 48px):

| ჯგუფი | სვეტი | px | სორტი | ფილტრი |
| --- | --- | --- | --- | --- |
| Equipment | Image | 64 | – | – |
| Equipment | Inventory Number | 112 | ✓ | Text |
| Equipment | Title | 110 | – | Text |
| Equipment | Category | 110 | ✓ | ხე |
| Relations | Branch | 130 | ✓ | ხე (ორგ. სტრუქტურა) |
| Check-in Information | Current Project / Warehouse / Rental | 176 | ✓ | Text |
| Telematic Information | Tracker | 92 | – | Multi-select + "No tracker added" |
| Telematic Information | Tracker IMEI | 153 | – | Text |
| Telematic Information | Last Signal | 116 | ✓ (Oldest / Newest) | – |
| Telematic Information | Current Location | 121 | – | Text |

**ცხრილის ქცევა:**
- ზემოთ არის სათაური "Fleet", ძებნა ("Search", ყველა ველში) და ზედა Branch და Category `Select`-ები, რომლებიც სვეტის ფილტრების იგივე state-ს იყენებენ.
- მწკრივზე დაჭერა მას მონიშნავს ან მოხსნის, გარდა მწკრივის საკუთარი ღილაკებისა.
- header-ის checkbox ყველა ნაჩვენებ მწკრივს მონიშნავს ან მოხსნის; როცა მხოლოდ ნაწილია მონიშნული, ტირს აჩვენებს.
- სვეტის ზომა იცვლება header-ის კიდის გადათრევით და ისრებით (←/→); ორმაგი დაჭერა ზომას აბრუნებს.
- ცარიელი შედეგი: Syn `EmptyState`, სათაური "No equipment matches the search and filters", ტექსტი "Change the search or clear the filters", ღილაკი "Clear filters".
- ფუტერი (SAM picker): "Discard" და "Submit"; Submit გათიშულია, როცა არაფერია მონიშნული.

**მონაცემები:**
- `EquipmentRecord`: `id`, `image?`, `inventoryNumber`, `title`, `categoryId`, `branchId`, `destination {kind: project|warehouse|rental, name, detail?} | null`, `tracker | null`, `imei | null`, `lastSignal` (ISO) `| null`, `location | null`.
- `EquipmentFilters`: `search`, `text` (სვეტის მიხედვით: condition და value), `categories[]`, `branches[]` (ფოთლები და სრულად არჩეული კვანძები), `trackers[]`.

**Figma-ს ტექნიკური დეტალები:**
- ლაიბრერი "Design system library (Copy)".
- კომპონენტების key-ები:

| კომპონენტი | key |
| --- | --- |
| Location filter | `a54811c55a40b40a6193e18483c4f3c1c45d0d37` |
| Select list (set) | `33331f5c0a1e0c1d8b047a1c81a5741d3c6fb15d` |
| list barrell | `a81a8dd0992ff3c0795be05f9915fa014106db28` |
| Multi Select list | `4a3eb806ddace96f4e02fe179bed46f52904d453` |
| Check box- dropdown | `05174c314a1f9a051ef0d9d7037b682773cd2a64` |
| Search input-Small | `579cb77dfcd235fd18c96640a781c62f285e0520` |
| Dropdown | `f48d31640090ac76cc74cfbb56c95134448a799a` |
| Checkbox 20 px | `66feff022c4938b9483b567d8174ef8b120bb54a` |

- ცხრილის ფრეიმის სტრუქტურა:
  - `Equipment table · scrolls sideways` → `Group · …` → `Columns` → `Column · <სახელი>`. პირველი შვილი header-ია, დანარჩენი 12 cell. ხილულია 6.
  - მონიშვნა: absolute მართკუთხედი `Selected row · <inv>`.
  - მწკრივები პოზიციით უნდა იმალებოდეს, რადგან Current Location სვეტის cell-ებს არასწორი სახელები აქვთ.
- ძირითადი ფრეიმის layout `GRID`-ია: ჩასმულ popup-ს `layoutPositioning = "ABSOLUTE"` სჭირდება.
- მომხმარებელი Figma-ში პარალელურად მუშაობს: დროებითი ნოდები canvas-ზე არ დატოვო.

## 5. რა დარჩა და ცნობილი პრობლემები

- **API:** `sampleData.ts` SAM ან RAM API-თ უნდა ჩანაცვლდეს.
- **Loading მდგომარეობა არ არის:** არც კოდში, არც Figma-ში. ლაიბრერიში არის "Loading" კომპონენტი, key `aa86e59ed971eafd7cb4cd6bcd74fe80f8a67ac5`.
- **⚙️ "Table settings" ღილაკი:** Figma-შია, კოდში არა, რადგან მისი ფუნქცია უცნობია. სავარაუდოდ სვეტების ჩვენება და დამალვაა.
- **ლაიბრერიში აკლია:**
  - checkbox-ის "Indeterminate" ვარიანტი; Figma-ში ჯერ დროებითი ტირია;
  - აქტიური ფილტრის და სორტის ხატულა;
  - Check box- dropdown-ის mixed მდგომარეობა (ხეში ნაწილობრივ არჩეული მშობელი).
- **ხის ჩაკეცილ მშობელს** ლაიბრერის სტრიქონში ისარი მაინც ქვევით აქვს მიმართული.
- **დასადასტურებელი:** Signal recency-ის ზღვრები (12 და 24 საათი) და Branch-ის სტრუქტურის ფერები Fleet DB-დან.
- **Submit-ის შემდეგი ეკრანი** (Create Alert drawer არჩეული ტექნიკით) Figma-ში უკვე არსებობს დიზაინერის ფრეიმებში, მაგ. "Geofence Filled Exit" Administration გვერდზე. Test გვერდზე არ არის.
- **Notification Center-ის დანარჩენი ეკრანები** (ალერტების სია, ისტორია, შექმნა) Figma-ში დიზაინერის ორიგინალებია Administration გვერდზე. იქ ახალი არაფერი დამატებულა.
- **ტესტები:** Playwright-ის შემოწმებები დროებითი სკრიპტები იყო და რეპოში არ არის. ღირს, რეპოში e2e ტესტად დაემატოს.

## 6. ტერმინები და ბიზნეს-ლოგიკა

| ტერმინი | მნიშვნელობა |
| --- | --- |
| **SAM** | syniotec-ის აპლიკაცია, რომელიც ფლოტს და აქტივებს მართავს. აქაა Settings, Administration და Notification Center. |
| **RAM** | syniotec-ის ქირავნობის (Rental) აპლიკაცია. Add Equipment ცხრილი SHARED-ია, ორივეში უნდა იმუშაოს, ამიტომ მასში არ არის მხოლოდ ერთ პროდუქტში არსებული ერთეულები: Tags, Crew, Status. |
| **SHARED** | კომპონენტი ან პაკეტი, რომელსაც SAM-იც და RAM-იც იყენებს. |
| **Syn** | syniotec-ის დიზაინ-სისტემა: Figma ლაიბრერი და ეს რეპო (ტოკენები, ხატულები, React კომპონენტები). |
| **Fleet Database (Fleet DB)** | ტექნიკის მთავარი ცხრილი. Add Equipment მისი სტილითა და ქცევითაა. |
| **IoT Alerts Manager / Notification Center** | ალერტები ტელემატიკური მოვლენებისთვის: Geofence Exit, Warehouse Exit, Project/Contract Exit, Area Exit, Outside Working Hours, Power Disconnected და სხვა. თითო ალერტს აქვს მიბმული ტექნიკა და მიმღებები. |
| **V15** | Equipment Views Explorer-ის პროტოტიპის მე-15 ვერსია: ქცევის წყარო. |
| **Check-in Information** | სად არის ტექნიკა ახლა: Project, Warehouse ან Rental (`destination.kind`). |
| **Telematic Information** | ტრეკერის მონაცემები: ტრეკერის ტიპი (syniotec CORE, DOT, DOT Mini, OBD, VOLT), IMEI, ბოლო სიგნალი, მდებარეობა. |
| **Branch** | ორგანიზაციული სტრუქტურა, ხე: კომპანია → რეგიონი → ფილიალი. ტექნიკა შეიძლება შუალედურ კვანძზეც იყოს მიბმული. |
| **Category** | ტექნიკის კატეგორიების ხე, მაგ. Earthmoving → Excavators. |
| **Charging Rules** | ამ სესიაში არ გამოყენებულა. |
