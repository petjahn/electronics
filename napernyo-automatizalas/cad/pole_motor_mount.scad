// =============================================================================
// Oszlopra szerelheto, fem-megerositett, gyorsan oldhato motortarto (Node B)
// Bambu Lab X1C / FDM-re optimalizalva: MINDEN ELEM TAMASZ NELKUL NYOMTATHATO!
// =============================================================================
// Kialakitas:
//   - 10-25 Nm reakcionyomatek miatt 2 db rozsdamentes U-bilincs / csobilincs
//     es 2 db 20x3 mm fem laposvas veszi fel a terhelest.
//   - A motor egy gyorsan kiemelheto bolcson (motor_cradle) ul: 2 db M6
//     szarnyascsavar meglazitasaval + a tengely stiftjenek kihuzasaval <15 mp
//     alatt leveheto a teljes motorblokk, es visszateheto a kezi tekerokar!
//   - Nyomtatas (ASA / PETG): 4-5 fal, 40-50% gyroid, 0 tamasz!
// =============================================================================

include <params.scad>

// Valaszthato elemek: "assembly", "pole_saddle", "motor_cradle", "rain_hood"
render_part = "assembly";

SADDLE_W = 86;
SADDLE_H = 110;
SADDLE_THICK = 22;
CRADLE_PLATE_W = 84;
CRADLE_PLATE_H = 92;
CRADLE_THICK = 10;
WINGNUT_X = 33;
WINGNUT_Y = 34;

module pole_cutout(h = 200) {
    if (POLE_SHAPE == "round") {
        translate([0, -(POLE_DIAMETER/2), 0])
            cylinder(d = POLE_DIAMETER + TOL, h = h, center = true);
    } else {
        translate([0, -(POLE_SQUARE_W/2), 0])
            cube([POLE_SQUARE_W + TOL, POLE_SQUARE_W + TOL, h], center = true);
    }
}

// 1. Oszlopra bilincselt alap-nyereg (allo helyzetben nyomtatva -> 0 tamasz!)
module pole_saddle() {
    ear_h = CLAMP_BAND_WIDTH + 8;
    difference() {
        union() {
            // Fo nyeregtest
            translate([0, SADDLE_THICK/2, 0])
                cube([SADDLE_W, SADDLE_THICK, SADDLE_H], center = true);

            // Felso/also bilincs-fulek 45 fokos also megtamasztassal (tamaszmentes!)
            for (z = [-CLAMP_SPACING/2, CLAMP_SPACING/2]) {
                hull() {
                    translate([0, 7, z])
                        cube([SADDLE_W + 14, 14, ear_h], center = true);
                    translate([0, 7, z - ear_h/2 - 7])
                        cube([SADDLE_W, 14, 1], center = true);
                }
            }
        }

        // Oszlop kontur kivagasa
        pole_cutout(SADDLE_H + 20);

        // Kozepes atmeno nyilas a napernyo tekerotengelyenek (45 fokos csepp-tetovel a tiszta nyomtatashoz)
        hull() {
            rotate([90, 0, 0])
                cylinder(d = max(METAL_INSERT_OD + 16, 44), h = 100, center = true);
            translate([0, 0, max(METAL_INSERT_OD + 16, 44) * 0.35])
                rotate([90, 0, 0])
                    cylinder(d = 12, h = 100, center = true);
        }

        // 2 db bilincs-horony az oszlophoz valo rogziteshez (45 fokos felso letoresekkel)
        for (z = [-CLAMP_SPACING/2, CLAMP_SPACING/2]) {
            hull() {
                translate([0, SADDLE_THICK - CLAMP_BAND_DEPTH/2 + 0.5, z])
                    cube([SADDLE_W + 24, CLAMP_BAND_DEPTH + 1, CLAMP_BAND_WIDTH + TOL], center = true);
                translate([0, SADDLE_THICK + 0.5, z + (CLAMP_BAND_WIDTH + TOL)/2 + CLAMP_BAND_DEPTH])
                    cube([SADDLE_W + 24, 1, 1], center = true);
            }
        }

        // 2 db fuggoleges horony a 20x3 mm-es fem merevito laposvasnak
        for (x = [-WINGNUT_X, WINGNUT_X]) {
            translate([x, SADDLE_THICK - FLAT_BAR_T/2 - 2, 0])
                cube([FLAT_BAR_W + TOL, FLAT_BAR_T + TOL, SADDLE_H + 2], center = true);
        }

        // 4 db M6 rogzitofurat a gyorsan oldhato motorbolcsohoz (M6 anyafeszekkel hatul)
        for (x = [-WINGNUT_X, WINGNUT_X]) {
            for (z = [-WINGNUT_Y, WINGNUT_Y]) {
                translate([x, SADDLE_THICK/2, z])
                    rotate([90, 0, 0])
                        cylinder(d = 6.4, h = SADDLE_THICK + 10, center = true);
                // M6 hatlapu anyafeszek (hatso oldal, csucs felfele a 30 fokos tetohoz!)
                translate([x, 5, z])
                    rotate([90, 30, 0])
                        cylinder(d = 11.6, h = 6, center = true, $fn = 6);
            }
        }
    }
}

// 2. Gyorsan leveheto motorbolcso
//    FONTOS: Allo helyzetben (z fuggolegesen!) nyomtasd!
//    Igy mind a hatso, mind az elso fal es a 2 oldalfal fuggolegesen no fel
//    az asztalrol -> 0 athidalas, 0 tamasz, es maximalis csavarasi szilardsag!
module motor_cradle() {
    standoff_len = MOTOR_OFFSET_Z - CRADLE_THICK;

    difference() {
        union() {
            // Hatso rogzitolap (a pole_saddle-hez fekszik fel)
            translate([0, CRADLE_THICK/2, 0])
                cube([CRADLE_PLATE_W, CRADLE_THICK, CRADLE_PLATE_H], center = true);

            // 2 oldalso merevito fal (nyomatekot adja at a motorbol a nyeregbe)
            for (x = [-CRADLE_PLATE_W/2 + 5, CRADLE_PLATE_W/2 - 5]) {
                translate([x, MOTOR_OFFSET_Z/2, 0])
                    cube([10, MOTOR_OFFSET_Z, CRADLE_PLATE_H], center = true);
            }

            // Elso motor-tartolap
            translate([0, MOTOR_OFFSET_Z - CRADLE_THICK/2, 0])
                cube([CRADLE_PLATE_W, CRADLE_THICK, CRADLE_PLATE_H], center = true);
        }

        // Belso ureg a tengelykapcsolonak es az enkoder tarcsanak (alul-felul nyitott!)
        translate([0, MOTOR_OFFSET_Z/2, 0])
            cube([CRADLE_PLATE_W - 22, max(standoff_len - 2, 10), CRADLE_PLATE_H + 4], center = true);

        // Hatso atmeno furat a tengelynek (csepp-tetovel)
        hull() {
            rotate([90, 0, 0])
                cylinder(d = max(METAL_INSERT_OD + 14, 42), h = 30, center = true);
            translate([0, 0, max(METAL_INSERT_OD + 14, 42) * 0.35])
                rotate([90, 0, 0])
                    cylinder(d = 12, h = 30, center = true);
        }

        // Motor kozpontosito vall kivagasa az elso lapon
        translate([0, MOTOR_OFFSET_Z, 0])
            rotate([90, 0, 0])
                cylinder(d = MOTOR_BOSS_DIA + TOL*2, h = CRADLE_THICK * 3, center = true);

        // Motor rogzitocsavar furatok (MOTOR_MOUNT_HOLES db, PCD kor menten)
        for (i = [0 : MOTOR_MOUNT_HOLES - 1]) {
            ang = i * (360 / MOTOR_MOUNT_HOLES) + 90;
            translate([cos(ang) * MOTOR_MOUNT_PCD/2, MOTOR_OFFSET_Z, sin(ang) * MOTOR_MOUNT_PCD/2])
                rotate([90, 0, 0])
                    cylinder(d = MOTOR_MOUNT_BOLT_DIA, h = CRADLE_THICK * 3, center = true);
        }

        // Gyorsan leakaszthato felso/also szarnyascsavar hornyok (felfele kiemelheto!)
        for (x = [-WINGNUT_X, WINGNUT_X]) {
            for (z = [-WINGNUT_Y, WINGNUT_Y]) {
                hull() {
                    translate([x, CRADLE_THICK/2, z])
                        rotate([90, 0, 0])
                            cylinder(d = 6.6, h = CRADLE_THICK + 4, center = true);
                    translate([x, CRADLE_THICK/2, z - 12])
                        rotate([90, 0, 0])
                            cylinder(d = 6.6, h = CRADLE_THICK + 4, center = true);
                }
            }
        }

        // Oldalso 45 fokos gyemant/rombusz ablak a gyorsstift (R-csapszeg) kihuzasahoz (0 tamasz!)
        translate([0, MOTOR_OFFSET_Z/2, 0])
            rotate([45, 0, 0])
                cube([CRADLE_PLATE_W + 10, 22, 22], center = true);
    }
}

// 3. Eso- es napvedo sapka a motorblokk fole
//    A teto sikja sikban fekszik a targyasztalon fejjel lefele nyomtatva -> 0 tamasz!
module rain_hood() {
    hood_w = CRADLE_PLATE_W + 16;
    hood_d = MOTOR_OFFSET_Z + 85;
    wall = 3.0;
    hood_h = 46;

    difference() {
        union() {
            // Sik teto (nyomtataskor ez fekszik teljesen sikban az asztalon!)
            translate([0, hood_d/2, -wall/2])
                cube([hood_w, hood_d, wall], center = true);
            // 2 oldalfal (felfele no ki az asztalrol nyomtataskor)
            for (x = [-hood_w/2 + wall/2, hood_w/2 - wall/2]) {
                translate([x, hood_d/2, -hood_h/2])
                    cube([wall, hood_d, hood_h], center = true);
            }
            // Hatfal
            translate([0, wall/2, -hood_h/2])
                cube([hood_w, wall, hood_h], center = true);
        }
        // Hatso rogzitofuratok (felso 2 db M6 csavarra csatlakozik)
        for (x = [-WINGNUT_X, WINGNUT_X]) {
            translate([x, wall/2, -22])
                rotate([90, 0, 0])
                    cylinder(d = 6.6, h = 16, center = true);
        }
    }
}

// --- Render valaszto (MINDEN alkatresz pontosan z = 0-n fekszik, 0 tamasz!) ---
if (render_part == "pole_saddle") {
    translate([0, 0, SADDLE_H/2])
        pole_saddle();
} else if (render_part == "motor_cradle") {
    // Allo helyzetben z = 0-n -> 0 athidalas, 0 tamasz!
    translate([0, 0, CRADLE_PLATE_H/2])
        motor_cradle();
} else if (render_part == "rain_hood") {
    // Fejjel lefele, sik teto pontosan z = 0-n -> 0 tamasz!
    rotate([180, 0, 0])
        rain_hood();
} else {
    // Osszeallitasi nezet (a rain_hood itt enyhen eloredontve is szerelheto)
    color("SlateGray") pole_saddle();
    color("SteelBlue") translate([0, SADDLE_THICK, 0]) motor_cradle();
    color("LightGray", 0.7) translate([0, SADDLE_THICK - 2, CRADLE_PLATE_H/2 + 10]) rain_hood();
}
