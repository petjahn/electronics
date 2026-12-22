// =============================================================================
// 6x6 m napernyo automatizalas - Kozponti CAD parameterek (mm)
// =============================================================================
// Hasznalat:
//   1. Amint lemered a napernyot es a kivalasztott motort, csak EZT a fajlt
//      kell atirni!
//   2. Nyisd meg a kivant .scad fajlt OpenSCAD-ben, allitsd be a `render_part`
//      valtozot, majd F6 -> Export as STL.
//   3. Nyomtatasi ajanlas: ASA (legjobb) vagy vilagos PETG, 4-5 fal, 40-50% gyroid.
// =============================================================================

$fn = 64;

// --- Nyomtatasi tures ---
TOL = 0.25;              // Altalanos illesztesi hezag (mm)
PRESS_TOL = 0.12;        // Szoros illesztes (csapagy, magnes)

// --- 1. KOZEPOSZLOP MERETEI (TODO: MERD LE!) ---
POLE_SHAPE = "round";    // "round" (kerek cso) vagy "square" (negyszog cso)
POLE_DIAMETER = 76.0;    // TODO: MERD LE! Kerek oszlop kulso atmeroje (mm)
POLE_SQUARE_W = 75.0;    // TODO: MERD LE! Negyszog oszlop oldala, ha "square"

// Oszlopbilincs (2 db rozsdamentes U-bilincs vagy 12-16 mm szeles csobilincs)
CLAMP_BAND_WIDTH = 16.0; // Bilincs / U-bilincs szelessege
CLAMP_BAND_DEPTH = 4.0;  // Horony melysege a bilincsnek
CLAMP_SPACING = 70.0;    // Also es felso bilincs tengelytavolsaga

// --- 2. TEKEROTENGELY MERETEI (TODO: MERD LE!) ---
SHAFT_PROFILE = "hex";   // "hex" (hatszog), "square" (negyszog), "round" (kerek)
SHAFT_AF = 12.0;         // TODO: MERD LE! Hatszog/negyszog laptavolsag vagy kerek atmero (mm)
SHAFT_PROTRUSION = 28.0; // TODO: MERD LE! Mennyit log ki a tengely az oszlopbol (mm)
QUICK_PIN_DIA = 5.0;     // Gyorsan kihuzhato acel biztosito-csapszeg (R-stift) atmeroje

// Fem betet (pl. 1/2" vagy 3/8" dugokulcsfej a 3D kuplung belsejeben!)
USE_METAL_INSERT = true;
METAL_INSERT_OD = 22.0;  // TODO: MERD LE a dugokulcs/fem huvely kulso atmerojet (mm)
METAL_INSERT_LEN = 26.0; // Fem huvely hossza

// --- 3. 24V CSIGAHAJTOMUVES MOTOR MERETEI (TODO: MERD LE A MOTORODON!) ---
MOTOR_SHAFT_DIA = 10.0;      // Motor kihajto tengely atmeroje (mm)
MOTOR_SHAFT_FLAT = 8.5;      // D-tengely lapolasa (ha nincs lapolas, = MOTOR_SHAFT_DIA)
MOTOR_MOUNT_HOLES = 3;       // Rogzitocsavarok szama (ablaktorlonel gyakran 3, iparinál 4)
MOTOR_MOUNT_PCD = 50.0;      // Csavarok osztokorenek atmeroje (mm)
MOTOR_MOUNT_BOLT_DIA = 6.2;  // M6 csavar atmeno furat
MOTOR_BOSS_DIA = 26.0;       // Motor kozpontosito vall atmeroje (mm)
MOTOR_OFFSET_Z = 42.0;       // Motor talp tavolsaga az oszlop falatol (kuplung helye)

// Fem megerosito laposvas (20x3 vagy 25x4 mm a 3D konzolba sullyesztve)
FLAT_BAR_W = 20.5;
FLAT_BAR_T = 3.5;

// --- 4. ENKODER ES VEGALLAS SZENZOROK ---
MAGNET_DIA = 6.0;            // Neodimium magnes atmero (mm)
MAGNET_THICK = 3.0;          // Neodimium magnes vastagsag (mm)
ENCODER_MAGNET_COUNT = 6;    // 6 magnes/fordulat -> 60 fokos felbontas (45 ford. = 270 impulzus)
ENCODER_WHEEL_OD = 56.0;     // Enkoder tarcsa atmero (mm)

// A3144 TO-92 Hall szenzor haz meretei (ragasztashoz/kionteshez)
HALL_W = 4.2;
HALL_T = 1.8;
HALL_H = 3.2;

// --- 5. ELEKTRONIKAI DOBOZ BELSO MERETEI (IP65 kotodoboz) ---
BOX_INNER_W = 142.0;         // 150x110 mm-es doboz belso szelessege
BOX_INNER_H = 102.0;         // 150x110 mm-es doboz belso magassaga
BOX_MOUNT_X = 128.0;         // Doboz belso rogzitocsatlakozok X tavolsaga
BOX_MOUNT_Y = 88.0;          // Doboz belso rogzitocsatlakozok Y tavolsaga

// --- 6. DIY 3D ANEMOMETER (2x 608-2RS csapagy + M8 tengely) ---
BEARING_608_OD = 22.0;
BEARING_608_ID = 8.0;
BEARING_608_H = 7.0;
ANEM_ARM_RADIUS = 65.0;      // Kanal kozeppont sugara a tengelytol (mm)
ANEM_CUP_DIA = 46.0;         // Felgomb kanal kulso atmeroje (mm)
ANEM_CUP_WALL = 1.8;         // Kanal falvastagsag (mm)
ANEM_MAGNETS = 2;            // 2 magnes/fordulat (180 fokra) - egyezzen config.h PULSES_PER_REV-vel!
