# Syn Design System: Figma → React სინქრონი (სესიის შეჯამება)

ბოლო განახლება: 2026-12-03. ბრენჩი: `claude/blissful-heisenberg-e3wa0t`. ბოლო კომიტი ამ ფაილამდე: `519478b`.

ეს ფაილი განკუთვნილია აგენტისთვის, რომელიც ამ ჩატს ვერ ხედავს. მომხმარებელს პასუხი **ქართულად** სჭირდება.

---

## 1. მიზანი: რას ვაკეთებდით და რატომ

- **რას ვაკეთებთ:** Figma-ს ბიბლიოთეკიდან („Design system library (Copy)“, fileKey `uNTCaDLpRs00HJFMOWXxP6`) ვაწყობთ React + TypeScript დიზაინ სისტემას **Syn**. პროდუქტი არის ტექნიკის, ფლოტის, ტექმომსახურების და ხალხის მართვის ოპერაციული პროგრამა.
- **სიმართლის წყარო:** Figma ვიზუალური წყაროა. რეპოში ის გარდაიქმნება ტოკენებად, აიკონებად და კომპონენტებად.
- **მუშაობის წესი (მომხმარებლის მოთხოვნა):** ვმუშაობთ ელემენტ-ელემენტად.
  1. ვადარებთ Figma-ს.
  2. ვასწორებთ.
  3. შედარებას ვდებთ შემოწმების გვერდზე („Syn Figma შემოწმება“).
  4. მომხმარებლის დადასტურების შემდეგ გადავდივართ შემდეგ ელემენტზე.
- **სტატუსი:**

  | # | ელემენტი | სტატუსი |
  | --- | --- | --- |
  | 01 | Input | ✅ დადასტურებული |
  | 02 | TextArea | ✅ დადასტურებული |
  | 03 | Dropdown (Select) | ⏳ გასწორებულია, მომხმარებლის დადასტურებას ელოდება |
  | 04 | Buttons | ⬜ შემდეგი (Figma გვერდი `1011:47597`) |

- **ორი გამოქვეყნებული Artifact გვერდი** (claude.ai, პირადი, მომხმარებლის ანგარიშზე):
  - **DS გვერდი** (Design System ტიპის Artifact): https://claude.ai/artifact/CAQuP4QeXXdTuPDUgJuacG
  - **შემოწმების გვერდი** „Syn Figma შემოწმება“ (Figma და კოდი გვერდიგვერდ, ბარათებად): https://claude.ai/artifact/3cBp4N6bUHAZzd72px641f

---

## 2. რა გაკეთდა

### რეპოს სტრუქტურა

| ადგილი | რა არის |
| --- | --- |
| `tokens/syn.tokens.json` | ტოკენების წყარო (DTCG ფორმატი) |
| `scripts/build-tokens.mjs` | ტოკენებიდან აგენერირებს `src/styles/tokens.css` (`--syn-*` ცვლადები, `.syn-text-*` კლასები) და `src/tokens.ts` ფაილებს |
| `icons/syn-icons.json` | აიკონების წყარო (Figma-ს ზომით) |
| `scripts/build-icons.mjs` | აგენერირებს `src/icons/icon-data.ts`; ამავე დროს `icons/svg`-ს 20×20-ზე გადაიყვანს |
| `scripts/icons-to-20.mjs` | 20×20 დაფის წესი; ნებისმიერ SVG ფოლდერზე გაეშვება |
| `scripts/atomic-layers.json` + `scripts/check-layers.mjs` | ატომური დიზაინის დონეები და მათი შემოწმება |
| `src/components/*.tsx` + `*.css` | 32 კომპონენტის ფაილი |
| `src/index.ts` | საჯარო ექსპორტები |
| `playground/` | Vite-ის ცოცხალი სტაილგაიდი; შეიცავს `RecordDrawer.tsx` და `MapDemo.tsx` |
| `docs/components.md` | კომპონენტების აღწერა |
| `docs/foundations.md` | ფერები, ტიპოგრაფია, ზომები |
| `docs/atomic-design.md` | ატომური დონეები |
| `docs/extraction-notes.md` | შენიშვნები Figma-დან ამოღების შესახებ |
| `assets/file-formats`, `assets/default-images` | Figma-დან ექსპორტირებული სურათები |

### კომპონენტები და მათი ატომური დონე

- **ატომები:** Icon, Button, IconButton, Checkbox, Radio, Switch, Tag, StatusChip, StatusBadge, Tooltip, Skeleton, Slider, Segmented, Avatar, Thumbnail, ProgressBar, FieldMessages, Value, Property.
- **მოლეკულები:** TextField, TextArea, PasswordField, QuantityField, PhoneField, Select, OptionList, DropdownPanel, RadioGroup, Tabs, NewTab, Notification, FileItem, EmptyState, Card, ChecklistItem, CommentReply, CommentEditor, DrawerRow, MapZoomControls, MapLayerSwitch, MapControls.
- **ორგანიზმები:** Accordion, Checklist, Comment, Dialog, Drawer, Section, Table, MapView.
- **შაბლონი:** Grid, GridItem (12 სვეტი).

### ამ სესიის ბოლო ნაწილის მთავარი სამუშაო (კომიტები)

**Select / Dropdown (`src/components/Select.tsx`, `Select.css`)** — სრულად გადაიწერა:
- **Figma-ს ტიპები:** Standard, Search (`searchable`), Multiple (`multiple`).
- **არჩეული მნიშვნელობები:** ველის ქვეშ 36px ჩიპებად (`showTags`); Multiple + Search ტიპში „+N“ მთვლელით.
- **სიის ვარიანტები (`OptionList`):** helper text, icon / image / swatch, prefix / suffix, 2 სვეტი, ჯგუფები (Figma „Barrell“, 3 დონემდე), checkbox-ები, „Nothing Found“ (empty) მდგომარეობა, scroll.
- **ქვედა ზოლი Multiple ტიპზე:** „Clear“ / „Apply“ (`listActions`; `null` მალავს).
- **`DropdownPanel`:** თავისუფალი შიგთავსის პანელი (ფილტრის მაგალითი: Location + Radius).
- **`labelPosition="outside"`:** ლეიბლი ველის გარეთ, Input-ის წესით.
- **კლავიატურა:**
  - ისრები, Home / End.
  - Right ხსნის ჯგუფს, Left ხურავს.
  - Enter / Space ირჩევს.
  - Escape ხურავს სიას ნებისმიერი ადგილიდან.
  - typeahead (ასოს აკრეფით გადასვლა) Standard ტიპზე.
  - Backspace ცარიელ ძებნაში შლის ბოლო მნიშვნელობას.
  - აქტიური რიგი ყოველთვის ჩანს (scroll-into-view).
  - ცალკე მდგომ `OptionList`-ს Tab-ით ფოკუსი ეძლევა.
- **ღია სია, Figma „Focused“ / Frame 3-ის მიხედვით:**
  - 362px სიგანე (ველზე ვიწრო არასდროს); 2 სვეტით 480px; ვიწრო ეკრანზე კიდიდან 16px.
  - ჩრდილი არ აქვს; 1px Cultured ჩარჩო შიგნით (inset box-shadow).
  - რიგები 358×48, 2px padding, რიგებს შორის 2px.
  - თაგვით გახსნისას ყველა რიგი თეთრია; კლავიატურით გახსნისას აქტიური რიგი ინთება.
  - ღია ველის 2px Eerie Black ჩარჩო **შიგნითაა**, ველი რჩება 288×56.

**EmptyState (`Media.tsx`):**
- ვარიანტი `general`: Cultured ფონი, 66×54 `empty-list` სურათი (SVG მომხმარებელმა მოგვაწოდა), ტექსტი „The list is empty“.

**Map (`Map.tsx`):**
- სხვა ბრენჩიდან შერწყმულია (`claude/ecstatic-bardeen-mshtwj`).
- `MapLayerSwitch`-ს დაემატა overlays: Terrain, Traffic, Transit; detail პანელი hover-ზე.

**Atomic design** (კომიტი `636f085`):
- `scripts/atomic-layers.json` თითოეულ კომპონენტს და ფაილს ანიჭებს დონეს.
- `npm run check:layers` ჩერდება შეცდომით, თუ:
  - ფაილი უფრო მაღალი დონის ფაილს იმპორტავს;
  - tokens / icons / utils რომელიმე კომპონენტს იყენებს;
  - ახალ ფაილს ან ექსპორტს დონე არ აქვს.
- `npm run build` ამ შემოწმებას პირველ ნაბიჯად უშვებს.
- დონე ჩაწერილია DS გვერდის ბარათების `subtitle`-შიც და კომპონენტების README-შიც.

**Icons 20×20** (კომიტი `519478b`):
- ყველა აიკონი 20×20 დაფაზეა.
- Figma-ში 16 აიკონი სხვა ზომის დაფაზეა (ფაილის ფორმატები 24×30, `tag2` / `info-button` 24×24, `slidebar` 81×17, `check-in-circle` 18×20, `damage` 21×21, `pin` 20×21, `filter` 20×17, `layers2` / `empty-state` 20×19). ეს 16 მასშტაბირდება, რომ ჩაეტიოს, და ცენტრდება.
- **გამონაკლისი — ილუსტრაციები:** `empty-list` (66×54) და `search-empty` (120×121).

### Select-ის ადრინდელი გასწორებები ამავე სესიაში
- Search ველზე ხელახალი დაკლიკება სიას ისევ ხსნის.
- Disabled ყველა ტიპზე: Cultured ფონი, Gray X ჩარჩო და ტექსტი.
- სიის რიგების სთეითები Figma-ს master კომპონენტებიდან: hover Misty Rose, selected Misty Rose + Medium.

### სხვა კომპონენტები, შეცვლილი ადრე ამ სესიაში
- **Checkbox:** მონიშვნის ნიშანი ცენტრში.
- **Switch:** ზომები მხოლოდ 20 და 24.
- **Tabs:** min-width 142 / 126.
- **Segmented:** მოძრავი thumb.
- **Table:** `striped` (ზებრა რიგები).
- **Checklist:** სთეითები `disabled`, `error`, hover, done.
- **Comment:** წყვეტილი ხაზები.
- **Dialog:** outline 2px დაშორებით.
- **Slider:** `state` (`hover` / `moving`).
- **Button:**
  - `state` (`hover` / `pressed`).
  - pressed რგოლი (Figma „Focus“) იყენებს `--btn-ring` / `--btn-gap`.
  - primary hover-ზე ტექსტი Silver Chalice.

---

## 3. გადაწყვეტილებები და მიზეზები

**მომხმარებლის წესები (მკაცრი):**
- **კუთხის რადიუსი:** 8 ყველგან. გამონაკლისები:
  - widget-ები (sections, cards, dialogs, notifications): 12
  - drawer-ის ზედა მარცხენა კუთხე: 48
  - კვადრატული checkbox: 2
  - pills / switches / radio: full
- **Input-ის ზომების წესი ყველა ველზე:**
  - სიმაღლეები: 56 / 48 / 36 / 24
  - ტექსტი ლეიბლის გარეშე: 16 / 14 / 14 / 12
  - ლეიბლი შიგნით: lg-ზე 12 / 14, md / sm-ზე 10 / 12
  - გარე ლეიბლი: Regular 14 Jet (sm / xs-ზე 12), 8px დაშორებით (12 და 4px 36 და 24 სიმაღლეზე)
- **ზომები ლუწია:** 2, 4, 6 … 24; 24-ის ზემოთ 8-ის ჯერადი. გამონაკლისი: შტრიხები და line-height.
- **ფერებს Figma-ს სახელები აქვს** (Candy Apple, Eerie Black, Cultured, Misty Rose, Silver Chalince …). CSS ცვლადის სახელი: `--syn-color-<group>-<name>`.
- **Dropdown-ის სია** ველის ქვეშ 2px-ით იწყება.

**Dropdown-თან დაკავშირებული გადაწყვეტილებები:**
- **Clear X** ჩანს მხოლოდ მაშინ, როცა ველს მნიშვნელობა აქვს ან რამე აკრეფილია. ცარიელ ველზე არ ჩანს, თუმცა Figma ცარიელზეც ხატავს (მომხმარებლის გადაწყვეტილება).
- **Clear / Apply ქვედა ზოლი** Multiple ტიპზე ნაგულისხმევად ჩართულია (მომხმარებლის მოთხოვნა).
- **Disabled „ფიგმასავით“:** master კომპონენტების მიხედვით (873:780, 873:14035) Cultured ფონი. 873:776 გვერდზე თეთრია, მაგრამ master-ს გავყევით.
- **Placeholder-ის ზომა:** Figma-ში Large ველზე Regular 18-ია. ჩვენ Input-ის წესით 16 დავტოვეთ.
- **სიის რიგის კუთხე:** Figma-ში 2px-ია, ჩვენ „8 ყველგან“ წესით 8px დავტოვეთ. მომხმარებელს ვკითხეთ, პასუხი ჯერ არ არის.
- **ფოკუსის ჩარჩო — Figma-ს შიდა წინააღმდეგობა:**
  - Input-ს Figma-ში 2px ჩარჩო **გარეთ** აქვს (OUTSIDE) → კოდშიც გარეთ დარჩა.
  - Dropdown-ს **შიგნით** (INSIDE) → კოდში შიგნითაა.
  - მომხმარებელს ვკითხეთ, ერთნაირი გავხადოთ თუ არა.
- **Filled ჩარჩო და X hover-ის ფერები** Input-სა და Dropdown-ში Figma-შიც განსხვავდება. ასე დავტოვეთ და მომხმარებელს ვაცნობეთ.

**სხვა გადაწყვეტილებები:**
- **Atomic design** ჩაირთო ნიშნებად, docs-ად და ავტომატურ შემოწმებად, ფოლდერების გადაწყობის გარეშე (მომხმარებლის არჩევანი).
  - DS გვერდზე ფუნქციური ჯგუფები (Forms, Data display …) უცვლელად დარჩა.
  - **Radio:** ფაილი მოლეკულაა (შიგ RadioGroup-ია), თვითონ Radio ატომია.
  - **DropdownPanel:** მოლეკულაა, რათა Select-ის ფაილი მოლეკულად დარჩეს და PhoneField-მა მისი გამოყენება შეძლოს.
- **Icons 20×20:** მომხმარებლის მოთხოვნა („სტანდარტად 20 20“). ილუსტრაციები გამონაკლისია, რადგან ისინი სურათებია და არა აიკონები.
  - DS გვერდზე ცალკე ჯგუფი „File formats“ (24×28 ბეჯები Figma-ს File formats გვერდიდან) **უცვლელად** დარჩა.

---

## 4. ტექნიკური დეტალები

**რეპო და Git:**
- **რეპო:** `easyvibesuxui-sketch/Syn-Design-System` (GitHub).
- **ბრენჩი:** `claude/blissful-heisenberg-e3wa0t`. პუში მხოლოდ ამ ბრენჩზე: `git push -u origin claude/blissful-heisenberg-e3wa0t`. PR არ შეგვიქმნია და მომხმარებელს არ უთხოვია.
- **კომიტის ბოლოს:** `Co-Authored-By` და `Claude-Session` ხაზები, სესიის attribution-ის მიხედვით. მოდელის სახელი სხვა ადგილას არ ჩაიწეროს.

**სტეკი:**
- React 18 (peer), TypeScript, Vite.
- `@fontsource/montserrat`.
- სათაურების ფონტი: ABC Favorit Expanded Medium.
- runtime-ზე დამოკიდებულება არ აქვს.

**სკრიპტები:**

| ბრძანება | რას აკეთებს |
| --- | --- |
| `npm run tokens` | ტოკენების გენერაცია |
| `npm run icons` | აიკონების გენერაცია |
| `npm run generate` | ორივე ერთად |
| `npm run dev` | playground (http://localhost:5173) |
| `npm run build` | `check:layers` → `generate` → `tsc` → `vite build`; შედეგი: `dist/syn.js`, `dist/syn.css`, `*.d.ts` |
| `npm run typecheck` | ტიპების შემოწმება |
| `npm run check:layers` | ატომური დონეების შემოწმება |

**CSS:**
- **Token ცვლადები:**
  - ფერები: `--syn-color-*` (მაგ. `--syn-color-light-misty-rose`, `--syn-color-black-eerie-black`)
  - სემანტიკური: `--syn-text-*`, `--syn-surface-*`, `--syn-border-*`, `--syn-action-*`, `--syn-status-*`
  - ზომები: `--syn-space-N` (მნიშვნელობით დასახელებული), `--syn-size-control-xs|sm|md|lg`
  - რადიუსები: `--syn-radius-element` (8), `-widget` (12), `-drawer` (48), `-xs` (2), `-full`
  - ტიპოგრაფია: `--syn-type-*` (Figma-ს text style-ების სახელებით)
  - დანარჩენი: `--syn-shadow-float`, `--syn-duration-fast|base`, `--syn-opacity-hover` (74%)
- **კლასების სახელები:** BEM-ის მსგავსი, `syn-` პრეფიქსით (`syn-select__list`, `syn-option`, `syn-field__box` …). სთეითების კლასები: `is-open`, `is-active`, `is-selected`, `is-disabled`.
- **ველის საერთო სტრუქტურა** (`TextField.css`): `.syn-field`, `.syn-field__box`, `--field-h`, `syn-field--floating`, `syn-field--outside`, `syn-field__outer-label`. Select ამას იყენებს.

**Icon API:**
- `<Icon name size? title? />`
- `iconData[name]` → `{ width: 20, height: 20, multicolor, body }`
- ერთფერიანი აიკონები `currentColor`-ს იყენებენ.
- ძველი სახელებისთვის: `iconAliases` (მაგ. `chevron-down` → `down`, `trash` → `trash-bin`).

**Figma:**
- ბიბლიოთეკა წაკითხულია MCP-ით, მხოლოდ კითხვის რეჟიმში.
- `use_figma` გამოიყენება `skillNames: "figma-use"`-ით; ყოველ სესიაზე ჯერ `create_session`.
- **მნიშვნელოვანი node-ები:**

  | node | რა არის |
  | --- | --- |
  | `873:776`, `873:780` | Dropdown გვერდი და მისი კომპონენტები |
  | `873:14035` | „Dropdon icons“ |
  | `928:3857` | Dropdown component set |
  | `928:3888` | Focused, Large; სია `928:4056` = Frame 3 |
  | `1011:47597` | Buttons გვერდი |
  | `1033:63` | „Buttons large“ |
  | `1088:21354` | „Smallest Button“ |
  | `1100:25969` | „Small buttons“ |
  | `1078:20514` | Chip |
  | `545:2845` | Inputs გვერდის ნოდი |
  | `89:2647` | Icons set |

**DS Artifact გვერდი (Design System ტიპი):**
- **ფაილები:**
  - `project/components/bundle.js` (IIFE: `window.Syn`), `bundle.css`, `index.d.ts`
  - `project/components/<Comp>/preview.html` + `README.md`
  - `project/README.md`, `project/tokens.json`, `project/design-system.json`
- **ბარათის მარკერი** (`preview.html`-ის პირველი ხაზი): `<!-- @dsCard group="…" height=N subtitle="Molecule · …" -->`
- **აიკონები:** აიტვირთება როგორც **assets (blob-ები)**. `design-system.json` → `assetGroups.Icons.files[<name>.svg] = {blob, name, size, type}`. აიკონის შესაცვლელად:
  1. ფაილი აიტვირთება Artifact asset-ად (25 ფაილამდე ერთ ჯერზე);
  2. `design-system.json`-ში ჩაიწერება ახალი blob id;
  3. ეს ფაილი გამოქვეყნდება **ბოლოს**.
- **ჯგუფები:** Icons (163), File formats (7), Default Images (5).
- **DS გვერდის აიკონების SVG-ებს აქვს დამატებითი სტილი:** `style="fill:light-dark(<ფერი>,#ffffff)"` (მუქი თემისთვის) და `color-scheme:light dark`.
- **ყოველი გამოქვეყნებისას:** `design-system.json`-ში `lastChange = {by, at, via:"Claude Code", note}` და ეს ფაილი ქვეყნდება ბოლოს. გამოქვეყნებამდე წაიკითხე მიმდინარე ვერსია, რადგან სერვერი ამოწმებს, ნანახია თუ არა.

**შემოწმების გვერდი:**
- სტატიკური HTML, სურათებით: `img/figma/*` (Figma-ს crop-ები) და `img/syn/*` (ჩვენი რენდერები).
- ბარათები: Input 1.x, TextArea 2.x, Dropdown 3.1–3.22 (3.22 = ღია სია ველის ქვეშ).
- სტატუსები: done / review / diff / missing.

---

## 5. რა დარჩა გასაკეთებელი და ცნობილი პრობლემები

### ⚠️ დაკარგული ინსტრუმენტები (მნიშვნელოვანი)

წინა კონტეინერის scratchpad წაიშალა. არ არსებობს:
- **DS გვერდის build-ის ხელსაწყოები:**
  - `rebuild.sh`: `npm run build` → esbuild `dsbuild/entry.ts`-ით, `--loader:.png=dataurl` → `header.txt` + `bundle.js` → `css.py` → `regen-dts.py`
  - `dsbuild/entry.ts`
- **რენდერის და ტესტის სკრიპტები:** `run-full.cjs`, `select-test.cjs` (10 ტესტი), `dd-audit.cjs`
- **შემოწმების გვერდის გენერატორი:** `review/build.py` და მისი სურათები
- **DS გვერდის ლოკალური ასლი** (`ds2/`)

აღდგენა შეიძლება გამოქვეყნებული გვერდებიდან:
- `Artifact read` → `project/components/bundle.js`, `preview.html` ფაილები, `design-system.json`.
- შემოწმების გვერდი — მისი HTML-ის წაკითხვით.

`entry.ts` ბიბლიოთეკის ყველა საჯარო ექსპორტს `window.Syn`-ზე სვამდა; MapView-იც შედიოდა. ახალი build-ის მარტივი გზა: Vite / esbuild-ით `src/index.ts`-ის IIFE build, `globalName: "Syn"`, React-ით გარე `window.React`-ზე.

### ღია საკითხები მომხმარებელთან
1. **Dropdown (03):** ელოდება დადასტურებას.
2. **ფოკუსის ჩარჩო:** Input გარეთ, Dropdown შიგნით — გავხადოთ თუ არა ერთნაირი.
3. **სიის რიგის კუთხე:** 2 (Figma) თუ 8 (წესი).
4. **Buttons (04) — მომხმარებლის გადასაწყვეტი:**
   - ღილაკის მინიმალური სიგანე 168 (Figma) თუ ტექსტზე მორგებული; ჩვენი რეკომენდაცია: 168.
   - `brand` (Candy Apple) ვარიანტი დარჩეს თუ ამოვიღოთ; Figma-ს Buttons გვერდზე არ არის.
   - ვარიანტების სახელები: დარჩეს `primary` / `secondary` / `accent` და docs-ში შესაბამისობა ჩაიწეროს (რეკომენდაცია), თუ გადავარქვათ Figma-ს Default / Outline / Secondary Filled-ზე.
   - Table: გადავაწყოთ Figma „Data sheet“-ზე (რიგები 56 / 48 / 36, Regular 14), თუ ცალკე კომპონენტად დავამატოთ.
5. **`slidebar`** 20×20-ზე წერტილებად ჩანს: ამოვიღოთ აიკონებიდან?
6. **„File formats“ ჯგუფი:** ისიც 20×20-ზე გადავიყვანოთ?
7. **ადრინდელი პასუხგაუცემელი კითხვები:**
   - person / crew EmptyState-ის Figma ბმული;
   - X-ის hover სტილის გათანაბრება Input-სა და Dropdown-ს შორის.

### Buttons (04) — უკვე ნაპოვნი აცდენები
- **ტექსტური ღილაკი:** Figma-ში სიმაღლე ზომას მიჰყვება (56 / 48 / 36) და ტექსტი Medium 16 / 14 / 12. ჩვენთან ყოველთვის 40px, Regular 14, და `size` არ მოქმედებს.
- **36px ღილაკის გვერდითი padding:** Figma 32, ჩვენთან 24.
- **24px ღილაკი („Smallest Button“):** თეთრი, Silver Chalice ჩარჩო, სრულად მომრგვალებული. ჩვენთან ვარიანტის მიხედვით, 8px კუთხით.
- **სიგანე:** Figma-ში ყველა ზომაზე 168.
- **კვადრატული IconButton (outline):** აიკონი Figma-ში Eerie Black, ჩვენთან Silver Chalice. disabled ჩარჩო Gray X უნდა იყოს. Selected სთეითი არ გვაქვს (Eerie Black ფონი, თეთრი აიკონი).
- **pressed სთეითი:** Figma-ში fill 4px-ით შიგნით + 1px რგოლი. ეს უკვე გაკეთებულია.

### Figma-ში თვითონ არეული (სასურველია დიზაინერს ეცნობოს)
- **Status Container:** ვარიანტის სახელები არეულია (`Small=Size`, `Big=Size`).
- **ტექსტური ღილაკი:** Large / Default სთეითში Regular 14, დანარჩენში Medium 16.
- **დაჭერილი ღილაკის შიდა კუთხე:** შავზე 2px, ნარინჯისფერზე 6px.
- **Chip ორ ადგილასაა:** კუთხე 8 და 4.
- **Close button** ექვს ადგილასაა, სამი ზომით.
- **Notification-ის სათაური:** ზოგ სთეითში Medium, ზოგში SemiBold.
- **სახელებში შეცდომები:** Stile, Desabled, Dissable, Desibled, Drower, Fillter, Pannel, Dropdon, notofication.

### ჯერ აუწყობელი Figma გვერდები
Date Picker (ველი და კალენდარი), Time Picker, Date Time picker, Upload (ღილაკი, Drag and drop), Rating & Voting, Navigation, Filter button, Expansion Pannel, Filler, notofication center, Banners. ასევე Radio switcher (149×36) და Tooltip small.

### ცნობილი პრობლემები
- **ტესტის ხარვეზი:** dd-audit-ის „A“ შემოწმებაში ქვედა სია დახურვისას გვერდი ასქროლდება და ტესტის დაკლიკება სხვაგან ხვდება. კომპონენტი სწორად მუშაობს.
- **ინფორმაციის წყარო:** Segmented, Comment, Checklist, Section / Card / Property, Skeleton და Grid Figma-ში არ არის. ისინი Drawer-ის რეფერენსიდანაა (SVG რეფერენსი).

---

## 6. ტერმინები და ბიზნეს-ლოგიკა

**Syn-ის ტერმინები:**
- **Syn:** დიზაინ სისტემის სახელი. „black-first“: მართვის ელემენტები Eerie Black-ია თეთრზე.
  - Candy Apple: ბრენდის მომენტებისა და ფოკუსისთვის.
  - Amber: მეორადი ბიძგი (secondary push).
  - სტატუსის ფერები მხოლოდ მდგომარეობას ნიშნავს.
- **პროდუქტის დომენი:** ტექნიკა (equipment), ფლოტი, ტექმომსახურება (maintenance), დაზიანება (damage), პროტოკოლი, რესურსები, ჩექლისტი, კომენტარები.
- **Record drawer:** ჩანაწერის ეკრანი მარჯვენა მხრიდან გამოსრიალებად პანელში:
  - ზედა მარცხენა კუთხე 48px;
  - DrawerRow-ები: სათაური, თვისებები, collaborators, tags;
  - Section-ები: Details, Custom fields, Checklist, Resources;
  - Comments / Activity.

  სრული მაგალითი: `playground/RecordDrawer.tsx`.

**Figma-ს სახელები, რომლებიც კოდში გვხვდება:**

| Figma | Syn / კოდი |
| --- | --- |
| Barrell | ჯგუფები Select-ის სიაში (გასაშლელი) |
| Filed several Selected | Multiple ტიპი ჩიპებით |
| Type Search / Type Multiple | Dropdown-ის ტიპები |
| Focus (ღილაკზე) | დაჭერილი (pressed) სთეითი |
| Ghost (`#f1f5f8`) | close-ღილაკის ფონი; ერთადერთი ფერი, რომელიც Figma-ს ცვლადი არ არის |
| Silver Chalince | Figma-ს წერილობითი ფორმა (Chalice-ის ნაცვლად); ფერის სახელში შენარჩუნებულია |

**სხვა ტერმინები:**
- **SAM, RAM, Charging Rules:** ამ სესიაში არ განხილულა. გარემოში ჩანს `syniotec_RAM` MCP კონექტორი (Syniotec-ის RAM სისტემა: ტექნიკა, ჯავშნები, კონტრაქტები, ინვოისები), მაგრამ ამ სამუშაოში არ გამოყენებულა.
