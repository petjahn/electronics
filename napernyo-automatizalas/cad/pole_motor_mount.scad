// =============================================================================
// Oszlopra szerelheto, fem-megerositett, gyorsan oldhato motortarto (Node B)
// =============================================================================
// Kialakitas:
//   - 10-25 Nm reakcionyomatek miatt 2 db rozsdamentes U-bilincs / csobilincs
//     es 2 db 20x3 mm fem laposvas veszi fel a terhelest.
//   - A motor egy gyorsan kiemelheto bolcson (motor_cradle) ul: 2 db M6
//     szarnyascsavar meglazitasaval + a tengely stiftjenek kihuzasaval <15 mp
//     alatt leveheto a teljes motorblokk, es visszateheto a kezi tekerokar!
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

// 1. Oszlopra bilincselt alap-nyereg (fixen az oszlopon marad szezon kozben)
module pole_saddle() {
    difference() {
        union() {
            // Fo nyeregtest
            translate([0, SADDLE_THICK/2, 0])
                cube([SADDLE_W, SADDLE_THICK, SADDLE_H], center = true);

            // Felso/also kiszelesites a bilincs-vezeteshez
            for (z = [-CLAMP_SPACING/2, CLAMP_SPACING/2]) {
                translate([0, 6, z])
                    cube([SADDLE_W + 14, 14, CLAMP_BAND_WIDTH + 8], center = true);
            }
        }

        // Oszlop kontur kivagasa
        pole_cutout(SADDLE_H + 20);

        // Kozepes atmeno nyilas a napernyo tekerotengelyenek (hogy kezi modban is szabad legyen!)
        rotate([90, 0, 0])
            cylinder(d = max(METAL_INSERT_OD + 16, 44), h = 100, center = true);

        // 2 db bilincs-horony az oszlophoz valo rogziteshez
        for (z = [-CLAMP_SPACING/2, CLAMP_SPACING/2]) {
            translate([0, SADDLE_THICK - CLAMP_BAND_DEPTH/2 + 0.5, z])
                cube([SADDLE_W + 20, CLAMP_BAND_DEPTH + 1, CLAMP_BAND_WIDTH + TOL], center = true);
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
                // M6 hatlapu anyafeszek (hatso oldal)
                translate([x, 5, z])
                    rotate([90, 0, 0])
                        cylinder(d = 11.6, h = 6, center = true, $fn = 6);
            }
        }
    }
}

// 2. Gyorsan leveheto motorbolcso (szarnyascsavarral nyitott kulcslyuk-hornyokkal!)
module motor_cradle() {
    standoff_len = MOTOR_OFFSET_Z - CRADLE_THICK;

    difference() {
        union() {
            // Hatso rogzitolap (a pole_saddle-hez fekszik fel)
            translate([0, CRADLE_THICK/2, 0])
                cube([CRADLE_PLATE_W, CRADLE_THICK, CRADLE_PLATE_H], center = true);

            // 2 oldalso merevito borda (nyomatekot adja at a motorbol a nyeregbe)
            for (x = [-CRADLE_PLATE_W/2 + 5, CRADLE_PLATE_W/2 - 5]) {
                translate([x, MOTOR_OFFSET_Z/2, 0])
                    cube([10, MOTOR_OFFSET_Z, CRADLE_PLATE_H], center = true);
            }

            // Elso motor-tartolap
            translate([0, MOTOR_OFFSET_Z - CRADLE_THICK/2, 0])
                cube([CRADLE_PLATE_W, CRADLE_THICK, CRADLE_PLATE_H], center = true);
        }

        // Belso ureg a tengelykapcsolonak es az enkoder tarcsanak
        translate([0, MOTOR_OFFSET_Z/2, 0])
            cube([CRADLE_PLATE_W - 22, max(standoff_len - 2, 10), CRADLE_PLATE_H + 4], center = true);

        // Hatso atmeno furat a tengelynek
        rotate([90, 0, 0])
            cylinder(d = max(METAL_INSERT_OD + 14, 42), h = 30, center = true);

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

        // Oldalso ablak a gyorsstift (R-csapszeg) kenyelmes kihuzasahoz
        translate([0, MOTOR_OFFSET_Z/2, 0])
            rotate([0, 90, 0])
                cylinder(d = 26, h = CRADLE_PLATE_W + 10, center = true);
    }
}

// 3. Eso- es napvedo sapka a motorblokk fole (felcsusztathato)
module rain_hood() {
    hood_w = CRADLE_PLATE_W + 16;
    hood_d = MOTOR_OFFSET_Z + 85;
    wall = 3.0;
    difference() {
        union() {
            // Ferde teto az eso elvezetesere
            translate([0, hood_d/2 - 2, 10])
                rotate([-8, 0, 0])
                    cube([hood_w, hood_d, wall], center = true);
            // Oldalfalak
            for (x = [-hood_w/2 + wall/2, hood_w/2 - wall/2]) {
                translate([x, hood_d/2 - 2, -14])
                    cube([wall, hood_d, 48], center = true);
            }
            // Hatfal
            translate([0, wall/2 - 2, -14])
                cube([hood_w, wall, 48], center = true);
        }
        // Hatso rogzitofuratok (felso 2 db M6 csavarra csatlakozik)
        for (x = [-WINGNUT_X, WINGNUT_X]) {
            translate([x, 0, -20])
                rotate([90, 0, 0])
                    cylinder(d = 6.6, h = 20, center = true);
        }
    }
}

// --- Render valaszto ---
if (render_part == "pole_saddle") {
    pole_saddle();
} else if (render_part == "motor_cradle") {
    rotate([-90, 0, 0]) motor_cradle();
} else if (render_part == "rain_hood") {
    rotate([180, 0, 0]) rain_hood();
} else {
    // Osszeallitasi nezet
    color("SlateGray") pole_saddle();
    color("SteelBlue") translate([0, SADDLE_THICK, 0]) motor_cradle();
    color("LightGray", 0.7) translate([0, SADDLE_THICK, CRADLE_PLATE_H/2 + 8]) rain_hood();
}
